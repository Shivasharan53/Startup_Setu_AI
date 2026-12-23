from app.core.security import hash_password, verify_password

password = "TestPassword123"

hashed = hash_password(password)

print("Password hashed:", hashed.startswith("$argon2"))

print(
    "Password verification:",
    verify_password(password, hashed)
)