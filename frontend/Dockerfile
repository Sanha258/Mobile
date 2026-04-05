FROM node:20-alpine

WORKDIR /app

# Instalar Expo CLI
RUN npm install -g expo-cli

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar código fonte
COPY . .

# Expor porta do Metro bundler
EXPOSE 19000
EXPOSE 19001
EXPOSE 19002

# Comando para iniciar o Expo
CMD ["expo", "start", "--tunnel"]