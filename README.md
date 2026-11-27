# 🌸 Daily Perfume — Haute Parfumerie & Clima

Aplicação web responsiva e monolítica em **Next.js 15 (App Router)** para gerenciar sua coleção pessoal de fragrâncias e receber recomendações personalizadas em tempo real com base na temperatura, umidade e condições meteorológicas da sua localização.

---

## 🌟 Funcionalidades

- **🌤️ Recomendações em Tempo Real pelo Clima**:
  - Integração com a API do **OpenWeatherMap** com detecção automática de geolocalização (GPS) ou busca manual de qualquer cidade.
  - Cálculo de afinidade térmica e evaporação das notas olfativas com a temperatura e umidade atuais.
  - Justificativas detalhadas e poéticas geradas via **Google Gemini AI**.

- **✨ Cadastro Automatizado com Inteligência Artificial**:
  - Basta digitar o nome do perfume (e a marca opcional) e clicar em **"Preencher com IA"**.
  - O Gemini preenche instantaneamente a pirâmide olfativa (topo, coração, base), climas ideais, ocasiões, intensidade, fixação estimada e emoji temático.

- **💎 Estética Luxuosa & Responsiva**:
  - Design premium com paleta dourada (*gold gradient*), preto e branco, tipografia *Playfair Display* e *Inter*.
  - **Dark Mode nativo** e fluido com persistência de tema.
  - 100% responsivo para celulares, tablets e desktops.

- **🗃️ Gestão da Coleção**:
  - Busca instantânea por nome, marca ou nota olfativa (ex: *bergamota*, *íris*).
  - Filtros por família olfativa (amadeirado, cítrico, aquático, oriental...) e por clima ideal.
  - Armazenamento em `localStorage` com camada de abstração em repositório (pronto para migração futura com Prisma).

---

## 🛠️ Tecnologias Utilizadas

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router & Server Routes)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Componentes**: [Radix UI](https://www.radix-ui.com/) + [Lucide React](https://lucide.dev/)
- **Inteligência Artificial**: [@google/generative-ai](https://www.npmjs.com/package/@google/generative-ai) (Google Gemini API)
- **Meteorologia**: [OpenWeatherMap API](https://openweathermap.org/)
- **Notificações**: [Sonner](https://sonner.emilkowal.ski/)
- **Deploy**: [Vercel](https://vercel.com/)

---

## 🚀 Como Executar Localmente

### 1. Clone o repositório:
```bash
git clone https://github.com/Guimirand4/daily-perfume.git
cd daily-perfume
```

### 2. Instale as dependências:
```bash
npm install
```

### 3. Configure as variáveis de ambiente:
Crie o arquivo `.env.local` na raiz:
```env
OPENWEATHER_API_KEY=sua_chave_aqui
GEMINI_API_KEY=sua_chave_aqui
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```
Acesse [http://localhost:3000](http://localhost:3000).

---

## 🌐 Deploy na Vercel

1. Importe o repositório na [Vercel](https://vercel.com/).
2. Adicione as variáveis de ambiente no painel:
   - `OPENWEATHER_API_KEY`
   - `GEMINI_API_KEY`
3. Clique em **Deploy**.
