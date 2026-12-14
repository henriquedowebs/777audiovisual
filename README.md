# 777 Audiovisual

Landing page da **777 Audiovisual**, produtora de vídeos corporativos, captação aérea com drone e cobertura de feiras em São Paulo. Os pedidos de orçamento seguem para o WhatsApp comercial.

## Executar localmente

Abra `index.html` em um navegador ou rode um servidor HTTP local para testar a página. O projeto usa HTML, CSS e JavaScript, sem etapa de compilação.

```bash
python -m http.server 3000
```

Acesse `http://localhost:3000`.

## Cliques no WhatsApp

A página adiciona o evento `whatsapp_click` à `dataLayer` com `cta_position`, `service`, `case_id` e os parâmetros de campanha disponíveis (`utm_source`, `utm_medium`, `utm_campaign`). O evento identifica o clique. Conversas iniciadas, propostas e vendas precisam ser registradas no atendimento.

Para receber o evento no GA4, instale o contêiner autorizado da 777 Audiovisual, crie um acionador de evento personalizado para `whatsapp_click` e conecte-o à tag de evento do GA4. Verifique os parâmetros com o modo Preview do GTM e o DebugView do GA4 antes de publicar. A página local mantém o evento na fila do navegador.
