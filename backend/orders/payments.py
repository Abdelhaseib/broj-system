"""FawryPay payment gateway client and server-side signature verification."""

import hashlib
import hmac
import logging
from decimal import Decimal
import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class PaymentConfigurationError(Exception):
    """Raised when FawryPay merchant credentials are missing or invalid."""


class PaymentGatewayError(Exception):
    """Raised when FawryPay returns an error or cannot be reached."""


class FawryPayService:
    """Handles FawryPay Express Checkout initialization and server-side webhook verification."""

    def __init__(self):
        self.merchant_code = (settings.FAWRY_MERCHANT_CODE or "").strip()
        self.security_key = (settings.FAWRY_SECURITY_KEY or "").strip()
        self.base_url = (settings.FAWRY_BASE_URL or "https://atfawry.fawrystaging.com").rstrip("/")
        self.return_url = settings.FAWRY_RETURN_URL

    def ensure_configured(self):
        if not self.merchant_code or not self.security_key:
            raise PaymentConfigurationError(
                "بوابة الدفع الإلكتروني فوري غير مهيأة حالياً. يرجى ضبط FAWRY_MERCHANT_CODE و FAWRY_SECURITY_KEY في متغيرات البيئة، أو اختيار الدفع عند الاستلام."
            )

    @staticmethod
    def format_amount(amount: Decimal) -> str:
        return f"{Decimal(amount):.2f}"

    def build_charge_signature(self, merchant_ref_num: str, customer_profile_id: str, items: list) -> str:
        """
        Compute SHA-256 request signature per FawryPay Hosted Checkout specification:
        SHA256(merchantCode + merchantRefNum + customerProfileId + returnUrl + itemsConcat + securityKey)
        where each item contributes itemId + quantity + price(2 decimals).
        """
        items_str = "".join(
            f"{item['itemId']}{item['quantity']}{self.format_amount(item['price'])}"
            for item in items
        )
        raw = (
            f"{self.merchant_code}"
            f"{merchant_ref_num}"
            f"{customer_profile_id}"
            f"{self.return_url}"
            f"{items_str}"
            f"{self.security_key}"
        )
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def create_checkout_link(self, order, payment) -> dict:
        """Initiate a real FawryPay Express Checkout session and return the redirect URL."""
        self.ensure_configured()

        customer_profile_id = str(order.user_id or order.phone)
        charge_items = [
            {
                "itemId": str(item.product_id or item.id),
                "description": item.product_name[:100],
                "price": float(item.unit_price),
                "quantity": item.quantity,
            }
            for item in order.items.all()
        ]
        if order.shipping_fee > 0:
            charge_items.append(
                {
                    "itemId": "SHIPPING",
                    "description": "رسوم التوصيل",
                    "price": float(order.shipping_fee),
                    "quantity": 1,
                }
            )

        signature = self.build_charge_signature(
            payment.merchant_ref_number, customer_profile_id, charge_items
        )

        payload = {
            "merchantCode": self.merchant_code,
            "merchantRefNum": payment.merchant_ref_number,
            "customerMobile": order.phone,
            "customerEmail": order.email,
            "customerName": order.full_name,
            "customerProfileId": customer_profile_id,
            "language": "ar-eg",
            "chargeItems": charge_items,
            "returnUrl": f"{self.return_url}?order_number={order.order_number}",
            "authCaptureModePayment": False,
            "signature": signature,
        }

        endpoint = f"{self.base_url}/fawrypay-api/api/payments/init"
        try:
            response = requests.post(endpoint, json=payload, timeout=15)
        except requests.RequestException as exc:
            logger.exception("FawryPay connection error for order %s", order.order_number)
            raise PaymentGatewayError(
                "تعذر الاتصال ببوابة الدفع فوري حالياً. يرجى المحاولة لاحقاً."
            ) from exc

        if response.status_code >= 400:
            logger.error("FawryPay error %s: %s", response.status_code, response.text)
            raise PaymentGatewayError(
                "رفضت بوابة الدفع فوري طلب التهيئة. تأكد من صحة بيانات الحساب التجاري."
            )

        # FawryPay init returns either a plain checkout URL string or JSON containing the URL
        content_type = response.headers.get("Content-Type", "")
        if "application/json" in content_type:
            data = response.json()
            payment_url = data.get("checkoutUrl") or data.get("redirectUrl") or ""
            raw = data
        else:
            payment_url = response.text.strip().strip('"')
            raw = {"checkoutUrl": payment_url}

        if not payment_url.startswith("http"):
            raise PaymentGatewayError("لم يتم استلام رابط دفع صالح من بوابة فوري.")

        return {"payment_url": payment_url, "raw": raw}

    def verify_webhook_signature(self, payload: dict) -> bool:
        """
        Verify FawryPay V2 server-to-server callback SHA-256 signature:
        SHA256(fawryRefNumber + merchantRefNumber + paymentAmount + orderAmount +
               orderStatus + paymentMethod + paymentRefrenceNumber + securityKey)
        """
        if not self.security_key:
            return False

        received_sig = str(payload.get("messageSignature", "")).lower().strip()
        if not received_sig:
            return False

        fawry_ref = str(payload.get("fawryRefNumber", ""))
        merchant_ref = str(payload.get("merchantRefNumber", ""))
        payment_amount = self.format_amount(Decimal(str(payload.get("paymentAmount", "0.00"))))
        order_amount = self.format_amount(Decimal(str(payload.get("orderAmount", "0.00"))))
        order_status = str(payload.get("orderStatus", ""))
        payment_method = str(payload.get("paymentMethod", ""))
        payment_ref_num = str(payload.get("paymentRefrenceNumber", ""))

        raw = (
            f"{fawry_ref}{merchant_ref}{payment_amount}{order_amount}"
            f"{order_status}{payment_method}{payment_ref_num}{self.security_key}"
        )
        expected_sig = hashlib.sha256(raw.encode("utf-8")).hexdigest().lower()
        return hmac.compare_digest(received_sig, expected_sig)

    def fetch_payment_status(self, merchant_ref_num: str) -> dict:
        """Query FawryPay status endpoint server-side to confirm transaction state."""
        self.ensure_configured()
        raw = f"{self.merchant_code}{merchant_ref_num}{self.security_key}"
        signature = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        endpoint = f"{self.base_url}/ECommerceWeb/Fawry/payments/status/v2"
        try:
            response = requests.get(
                endpoint,
                params={
                    "merchantCode": self.merchant_code,
                    "merchantRefNumber": merchant_ref_num,
                    "signature": signature,
                },
                timeout=15,
            )
            response.raise_for_status()
            return response.json()
        except requests.RequestException as exc:
            logger.exception("FawryPay status check failed for %s", merchant_ref_num)
            raise PaymentGatewayError("تعذر التحقق من حالة الدفع لدى فوري.") from exc
