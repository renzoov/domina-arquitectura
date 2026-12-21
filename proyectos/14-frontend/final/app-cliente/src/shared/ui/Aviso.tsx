/** Lo que salió mal, dicho en voz alta también para un lector de pantalla. */
export const Aviso = ({ error }: { error: Error | null }) => (error ? <p className="aviso" role="alert">{error.message}</p> : null);
