-- DropTable: registros de auditoría sin uso en la aplicación.
DROP TABLE "audit_logs";

-- DropTable: las sesiones viven en Redis (ver server/features/session/SessionService.ts).
DROP TABLE "sessions";
