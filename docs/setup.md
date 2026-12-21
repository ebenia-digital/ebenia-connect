# EBENIA Connect — diagnóstico inicial

Worker independente para verificar o webhook da Meta e registrar status de entrega e códigos de erro. Não envia respostas, não altera números e não persiste dados de clientes.

1. No Cloudflare Workers, importe este repositório e configure a implantação com Wrangler (npx wrangler deploy).
2. Configure os secrets META_VERIFY_TOKEN (valor aleatório escolhido por você) e META_APP_SECRET (segredo do aplicativo Meta). Nunca publique esses valores.
3. Confirme GET /health e configure a URL HTTPS do Worker com /webhook na Meta, usando o mesmo token de verificação.
4. Assine o campo messages e confirme a assinatura da conta WhatsApp de teste ao aplicativo.
5. Abra os logs do Worker, reenvie a mensagem de teste e procure delivery_status e error_codes.

D1, autenticação multicliente, retenção de dados, testes automatizados e IA são etapas futuras. Não use este protótipo como serviço de produção.
