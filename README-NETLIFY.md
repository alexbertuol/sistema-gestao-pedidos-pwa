# Sistema de Gestão de Pedidos - PWA com Netlify

Este é um PWA (Progressive Web App) completo para gestão de pedidos com sincronização em tempo real, desenvolvido para funcionar em múltiplos dispositivos (PCs e smartphones Android) simultaneamente.

## 🚀 Deploy no Netlify

### Pré-requisitos
1. Conta no [Netlify](https://netlify.com)
2. Banco de dados PostgreSQL (recomendado: [Neon](https://neon.tech))
3. Repositório Git (GitHub, GitLab, etc.)

### Configuração do Deploy

1. **Conecte seu repositório ao Netlify:**
   - Acesse seu dashboard do Netlify
   - Clique em "New site from Git"
   - Conecte seu repositório

2. **Configurações de Build:**
   ```
   Build command: npm run build
   Publish directory: client/dist
   ```

3. **Variáveis de Ambiente:**
   No painel do Netlify, vá em Site settings > Environment variables e adicione:
   ```
   DATABASE_URL=sua_url_do_postgresql
   ```

4. **Configuração do netlify.toml:**
   O arquivo `netlify.toml` já está configurado com:
   - Redirecionamentos para API functions
   - Headers para PWA
   - Configurações de cache otimizadas

### Estrutura do Projeto

```
/
├── client/                 # Frontend React
│   ├── src/               # Código fonte
│   ├── public/            # Assets estáticos
│   └── dist/              # Build final (gerado)
├── netlify/
│   └── functions/
│       └── api.js         # Serverless functions
├── shared/
│   └── schema.ts          # Schemas compartilhados
└── netlify.toml           # Configuração do Netlify
```

## 📱 Funcionalidades PWA

- **Instalável:** Pode ser instalado como app nativo no Windows 11 e Android
- **Offline:** Funciona mesmo sem conexão (com limitações)
- **Responsivo:** Interface adaptada para desktop e mobile
- **Sincronização:** Atualizações em tempo real entre dispositivos

## 🛠️ Funcionalidades do Sistema

### Gestão de Pedidos
- Cadastro completo de clientes (nome, telefone)
- Múltiplos itens por pedido
- Categorias: Papelaria, MDF, Sublimação
- Origens: WhatsApp, Messenger, Instagram
- Status: Em produção, Trabalho pronto, Produto retirado, Produto pago

### Sistema de Valores
- Campos inteligentes (não precisa digitar ",00")
- Cálculo automático de totais
- Controle de pagamentos parciais
- Exibição de valor restante

### Relatórios
- Relatórios mensais por categoria
- Estatísticas de faturamento
- Backup e restauração de dados

## 🔧 Desenvolvimento Local

1. Clone o repositório
2. Configure as variáveis de ambiente no arquivo `.env`
3. Execute os comandos:
   ```bash
   npm install
   npm run dev
   ```

## 📊 Banco de Dados

O sistema usa PostgreSQL com as seguintes tabelas:
- `orders` - Pedidos principais
- `order_items` - Itens dos pedidos
- `users` - Usuários do sistema

## 🌐 Acesso Multi-dispositivo

Após o deploy, o PWA estará disponível na URL fornecida pelo Netlify e poderá ser:
- Acessado via navegador em qualquer dispositivo
- Instalado como aplicativo nativo
- Sincronizado em tempo real entre todos os dispositivos conectados

## 🔒 Segurança

- Conexão HTTPS automática via Netlify
- Variáveis de ambiente protegidas
- Validação de dados no frontend e backend

## 📞 Suporte

Para questões técnicas ou melhorias, consulte a documentação do projeto ou entre em contato com o desenvolvedor.