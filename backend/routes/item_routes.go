package routes

import (
	"procurement-backend/controllers"
	"procurement-backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func ItemRoutes(app fiber.Router) {
	api := app.Group("/api/items", middleware.Protected())

	api.Get("/", controllers.GetItems)
	api.Post("/", controllers.CreateItem)
	api.Put("/:id", controllers.UpdateItem)
	api.Delete("/:id", controllers.DeleteItem)
}
