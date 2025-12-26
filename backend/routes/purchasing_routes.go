package routes

import (
	"procurement-backend/controllers"
	"procurement-backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func PurchasingRoutes(app *fiber.App) {
	api := app.Group("/api/purchases", middleware.Protected())

	api.Get("/", controllers.GetPurchases)
	api.Post("/", controllers.CreatePurchase)
}
