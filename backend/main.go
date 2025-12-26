package main

import (
	"fmt"
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/joho/godotenv"

	"procurement-backend/config"
	"procurement-backend/database"
	"procurement-backend/models"
	"procurement-backend/routes"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	conf := config.LoadConfig()

	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		conf.DBHost, conf.DBUser, conf.DBPass, conf.DBName, conf.DBPort,
	)

	database.Connect(dsn)

	database.DB.AutoMigrate(
		&models.User{},
		&models.Item{},
		&models.Purchasing{},
		&models.PurchasingDetail{},
		&models.Supplier{},
	)

	app := fiber.New()

	app.Get("/", func(c *fiber.Ctx) error {
		return c.SendString("Api is connected!")
	})

	routes.Register(app)

	log.Fatal(app.Listen(":" + conf.AppPort))
}
