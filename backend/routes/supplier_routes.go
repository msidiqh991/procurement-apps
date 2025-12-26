package routes

import (
	"procurement-backend/controllers"
	"procurement-backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func SupplierRoutes(app *fiber.App) {
	api := app.Group("/api/suppliers", middleware.Protected())

	api.Get("/", controllers.GetSuppliers)
	api.Post("/", controllers.CreateSupplier)
	api.Put("/:id", controllers.UpdateSupplier)
	api.Delete("/:id", controllers.DeleteSupplier)
}
