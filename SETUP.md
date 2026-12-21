# EBENIA Connect — diagnóstico inicial

Protótipo de webhook somente para o número de teste. Não envia mensagens, não armazena conteúdo de conversas nem números de destinatários. O banco guarda IDs de mensagens, status, timestamps e códigos de erro. Não há endpoint público de consulta.

## Cloudflare
1. Criar banco D1 independente ebenia-connect-db.
2. Adicionar ao wrangler.jsonc o binding d1_databases com binding DB, database_name ebenia-connect-db e database_id real.
3. Aplicar migrations/0001_delivery.sql ao banco remoto.
4. Configurar META_APP_SECRET e META_VERIFY_TOKEN como secrets do Worker; TEST_PHONE_NUMBER_ID como variável com ID do número de teste. Não publicar credenciais.
5. Implantar Worker e testar /health.
6. Na Meta configurar callback HTTPS /webhook, mesmo verify token e assinar campo messages; confirmar inscrição do aplicativo na WABA de teste.
7. Enviar nova mensagem de teste e consultar delivery_events pelo painel D1. Não migrar número comercial.

A implantação e os testes de integração ainda estão pendentes. Não ativar produção sem controles de acesso, isolamento multitenant, retenção e revisão LGPD.
