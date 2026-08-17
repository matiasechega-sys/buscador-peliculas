import { z } from "zod";

// Reglas mínimas de contraseña: 8+ caracteres, al menos una letra y un
// número. No pedimos símbolos especiales para no volver el registro
// tedioso; si querés endurecerlo, es acá.
export const SignupSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Ingresá tu email.")
    .email("Ingresá un email válido."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(/[a-zA-Z]/, "La contraseña debe tener al menos una letra.")
    .regex(/[0-9]/, "La contraseña debe tener al menos un número."),
});

// En login no repetimos las reglas de fuerza de la contraseña: si el
// usuario tiene una cuenta vieja con una contraseña más débil, tiene
// que poder seguir entrando. Solo validamos que no venga vacío.
export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Ingresá tu email.")
    .email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export type SignupInput = z.infer<typeof SignupSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
