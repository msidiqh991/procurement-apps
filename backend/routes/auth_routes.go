package routes

import (
	"procurement-backend/controllers"

	"github.com/gofiber/fiber/v2"
)

func AuthRoutes(app fiber.Router) {
	api := app.Group("/api/auth")
	api.Post("/register", controllers.Register)
	api.Post("/login", controllers.Login)
}
