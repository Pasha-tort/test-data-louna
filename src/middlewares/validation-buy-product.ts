import { z } from "zod";
import { FastifyReply, FastifyRequest } from "fastify";

const buySchema = z.object({
  userId: z.number().int().min(1),
  productId: z.number().int().min(1),
  quantity: z.number().int().min(1),
});
export type TypeBuySchema = z.infer<typeof buySchema>;

export async function validationBuyProduct(
  req: FastifyRequest,
  reply: FastifyReply
) {
  const parsed = buySchema.safeParse(req.body);

  if (!parsed.success) {
    reply.status(400).send({
      message: "Validation failed",
      errors: parsed.error.format(),
    });
    return;
  }

  req.body = parsed.data;
  return;
}
