import { Request, Response, NextFunction } from "express";
import { validationResult, check, ValidationChain } from "express-validator";
import { ValidationError } from "../utils/errors"; // Pastikan path ini benar

// ------------------------------------
// 1. VALIDATION HANDLER MIDDLEWARE
// ------------------------------------

/**
 * Middleware untuk memproses dan menangani hasil validasi.
 */
export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Gabungkan semua pesan kesalahan menjadi satu string
    const errorMessages = errors
      .array({ onlyFirstError: true }) // Hanya ambil pesan kesalahan pertama per field
      .map((err) => err.msg)
      .join(", ");

    // Kirim kesalahan ke error handler Express
    return next(new ValidationError(errorMessages));
  }

  next();
};

// ------------------------------------
// 2. AUTHENTICATION VALIDATIONS
// ------------------------------------

// Tipe untuk memudahkan penulisan
type ValidationRule = ValidationChain[];

/**
 * Registration validation rules
 */
export const registerValidation: ValidationRule = [
  check("fullName")
    .trim()
    .notEmpty()
    .withMessage("Nama lengkap wajib diisi.")
    .isLength({ min: 3, max: 100 })
    .withMessage("Nama lengkap harus antara 3 dan 100 karakter."),

  check("username")
    .trim()
    .notEmpty()
    .withMessage("Username wajib diisi.")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username harus antara 3 dan 30 karakter.")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage(
      "Username hanya boleh mengandung huruf, angka, dan garis bawah."
    ),

  check("email")
    .trim()
    .notEmpty()
    .withMessage("Email wajib diisi.")
    .isEmail()
    .withMessage("Harap berikan email yang valid.")
    .normalizeEmail(),

  check("password")
    .notEmpty()
    .withMessage("Password wajib diisi.")
    .isLength({ min: 6 })
    .withMessage("Password minimal harus 6 karakter."),
];

/**
 * Login validation rules
 */
export const loginValidation: ValidationRule = [
  check("username")
    .trim()
    .notEmpty()
    .withMessage("Username atau email wajib diisi."),

  check("password").notEmpty().withMessage("Password wajib diisi."),
];

/**
 * Forgot password validation rules
 */
export const forgotPasswordValidation: ValidationRule = [
  check("email")
    .trim()
    .notEmpty()
    .withMessage("Email wajib diisi.")
    .isEmail()
    .withMessage("Harap berikan email yang valid.")
    .normalizeEmail(),
];

/**
 * Reset password validation rules
 */
export const resetPasswordValidation: ValidationRule = [
  check("token").notEmpty().withMessage("Reset token wajib diisi."),

  check("newPassword")
    .notEmpty()
    .withMessage("New password wajib diisi.")
    .isLength({ min: 6 })
    .withMessage("Password minimal harus 6 karakter."),

  check("confirmPassword")
    .notEmpty()
    .withMessage("Konfirmasi password wajib diisi.")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Konfirmasi password tidak cocok dengan password baru."),
];

/**
 * Update profile validation rules
 */
export const updateProfileValidation: ValidationRule = [
  check("fullName")
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Nama lengkap harus antara 3 dan 100 karakter."),

  check("phoneNumber")
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage("Harap berikan nomor telepon yang valid."),

  check("address")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Alamat tidak boleh melebihi 500 karakter."),
];

// ------------------------------------
// 3. PROPERTY VALIDATIONS
// ------------------------------------

/**
 * Property creation validation rules
 */
export const createPropertyValidation: ValidationRule = [
  check("title")
    .trim()
    .notEmpty()
    .withMessage("Judul properti wajib diisi.")
    .isLength({ min: 10, max: 200 })
    .withMessage("Judul harus antara 10 dan 200 karakter."),

  check("description")
    .trim()
    .notEmpty()
    .withMessage("Deskripsi wajib diisi.")
    .isLength({ min: 50 })
    .withMessage("Deskripsi minimal harus 50 karakter."),

  check("propertyType")
    .notEmpty()
    .withMessage("Tipe properti wajib diisi.")
    .isIn(["RUMAH", "APARTEMEN", "RUKO", "TANAH", "VILLA", "LAINNYA"])
    .withMessage("Tipe properti tidak valid."),

  check("price")
    .notEmpty()
    .withMessage("Harga wajib diisi.")
    .isNumeric()
    .withMessage("Harga harus berupa angka.") // Tambahkan check isNumeric
    .isFloat({ min: 0 })
    .withMessage("Harga harus berupa angka positif."),

  check("address").trim().notEmpty().withMessage("Alamat wajib diisi."),

  check("city").trim().notEmpty().withMessage("Kota wajib diisi."),

  check("province").trim().notEmpty().withMessage("Provinsi wajib diisi."),
];
