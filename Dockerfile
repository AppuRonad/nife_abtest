# Use an official Node runtime as a base image
FROM node:16

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install npm dependencies
RUN npm install

# Copy the entire project directory to the working directory
COPY . .

# Expose port 3000 to the outside world
EXPOSE 3000

# Command to run when starting the container.
#
# IMPORTANT: this runs the actual `react-scripts start` dev server as the
# container's live process (not a prebuilt static bundle served by nginx).
# That's what makes variant A and variant B actually different at runtime:
# each container independently compiles its own bundle on boot and inlines
# whatever REACT_APP_* env vars ITS OWN container has at that moment
# (VARIANT/REACT_APP_VARIANT, injected per-variant by nife.io's A/B testing
# deployment logic). If this instead did `npm run build` + serve a static
# folder, both variants would ship the identical prebuilt bundle regardless
# of their env vars, since CRA inlines REACT_APP_* at build time, not
# request time.
CMD ["npm", "run", "start"]
