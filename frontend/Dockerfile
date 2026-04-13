FROM node:20-alpine

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./
RUN npm config set fetch-retry-maxtimeout 600000 \
 && npm config set fetch-retries 5 \
 && npm config set fetch-timeout 600000 \
 && npm ci


# Copiar código fonte
COPY . .

# Expor porta do Metro bundler
EXPOSE 8081
EXPOSE 19000
EXPOSE 19001
EXPOSE 19002

# Comando para iniciar o Expo
CMD ["npx","expo", "start", "--lan"]