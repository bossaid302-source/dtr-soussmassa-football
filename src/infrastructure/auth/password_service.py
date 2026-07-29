import hashlib
import os


class PasswordService:

    @staticmethod
    def hash_password(password: str) -> str:
        salt = os.urandom(32)
        key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
        return salt.hex() + ":" + key.hex()

    @staticmethod
    def verify_password(password: str, stored_hash: str) -> bool:
        salt_hex, key_hex = stored_hash.split(":")
        salt = bytes.fromhex(salt_hex)
        stored_key = bytes.fromhex(key_hex)
        new_key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
        return new_key == stored_key

    @staticmethod
    def generate_temp_password(length: int = 8) -> str:
        import secrets
        import string
        chars = string.ascii_letters + string.digits
        return "".join(secrets.choice(chars) for _ in range(length))
