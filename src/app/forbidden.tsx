export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-lg rounded-[32px] border border-stone-200 bg-white p-8 shadow-[0_30px_90px_rgba(50,30,10,0.14)]">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand">403 Forbidden</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          No tienes permisos para entrar aqui.
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          La ruta existe, pero tu rol actual no tiene el permiso requerido. Solicita acceso a un administrador si
          necesitas esta funcion.
        </p>
      </div>
    </div>
  );
}
