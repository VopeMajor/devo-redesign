/** Erro de regra de negócio com status HTTP. As rotas convertem em { ok: false, error, code? } com esse status. */
export class RecordError extends Error {
  constructor(
    message: string,
    public status = 400,
    /** Para a tela saber o que fazer (ex.: 'mudou' = outra pessoa mexeu antes). */
    public code?: string,
  ) {
    super(message)
  }
}
