# Base image
FROM node:lts

# Set working directory
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy all source code
COPY . .

# Expose port (π.χ. 3002 για αποφυγή σύγκρουσης)
EXPOSE 3002

# Start the service
CMD ["npm", "start"]
