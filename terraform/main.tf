terraform {
  required_version = ">= 1.5.0"
  required_providers {
    render = {
      source  = "render-oss/render"
      version = "~> 1.0"
    }
    vercel = {
      source  = "vercel/vercel"
      version = "~> 1.0"
    }
  }
}

provider "render" {
  # api_key is read from RENDER_API_KEY env variable
}

provider "vercel" {
  # api_token is read from VERCEL_API_TOKEN env variable
}

# Define Render PostgreSQL database
resource "render_postgres" "database" {
  name             = "greenwich-ceremony-db"
  plan             = "free"
  region           = "singapore"
  database_name    = "graduation"
  user             = "admin"
}

# Define Render Web Service for Backend Node.js API
resource "render_web_service" "backend" {
  name         = "greenwich-ceremony-backend"
  plan         = "free"
  region       = "singapore"
  start_command = "npm start"
  build_command = "npm install && npx prisma generate"
  
  env_vars = {
    "NODE_ENV"     = "production"
    "PORT"         = "5000"
    "DATABASE_URL" = render_postgres.database.connection_info.connection_string
  }
}

# Define Vercel Project for Frontend Vue 3 Webapp
resource "vercel_project" "frontend" {
  name      = "greenwich-ceremony-frontend"
  framework = "vite"
  
  git_repository = {
    type = "github"
    repo = "greenwich-ceremony-registration"
  }
}

# Set Frontend Environment variables pointing to Backend service URL
resource "vercel_project_environment_variable" "api_url" {
  project_id = vercel_project.frontend.id
  key        = "VITE_API_URL"
  value      = "https://${render_web_service.backend.name}.onrender.com/api"
  type       = "plain"
  target     = ["production", "preview", "development"]
}

resource "vercel_project_environment_variable" "socket_url" {
  project_id = vercel_project.frontend.id
  key        = "VITE_SOCKET_URL"
  value      = "https://${render_web_service.backend.name}.onrender.com"
  type       = "plain"
  target     = ["production", "preview", "development"]
}
