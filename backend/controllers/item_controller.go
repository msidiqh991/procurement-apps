package controllers

import (
	"procurement-backend/database"
	"procurement-backend/models"

	"github.com/gofiber/fiber/v2"
)

type ItemRequest struct {
	Name  string  `json:"name"`
	Stock int     `json:"stock"`
	Price float64 `json:"price"`
}

func GetItems(c *fiber.Ctx) error {
	var items []models.Item
	database.DB.Find(&items)
	return c.JSON(items)
}

func CreateItem(c *fiber.Ctx) error {
	var req ItemRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid input"})
	}

	if req.Name == "" || req.Stock < 0 || req.Price <= 0 {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid item data"})
	}

	item := models.Item{
		Name:  req.Name,
		Stock: req.Stock,
		Price: req.Price,
	}

	if err := database.DB.Create(&item).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create item"})
	}

	return c.Status(201).JSON(item)
}

func UpdateItem(c *fiber.Ctx) error {
	id := c.Params("id")

	var item models.Item
	if err := database.DB.First(&item, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Item not found"})
	}

	var req ItemRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid input"})
	}

	item.Name = req.Name
	item.Stock = req.Stock
	item.Price = req.Price

	database.DB.Save(&item)
	return c.JSON(item)
}

func DeleteItem(c *fiber.Ctx) error {
	id := c.Params("id")

	if err := database.DB.Delete(&models.Item{}, id).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete item"})
	}

	return c.JSON(fiber.Map{"message": "Item deleted"})
}
