package controllers

import (
	"fmt"
	"log"
	"procurement-backend/config"
	"procurement-backend/database"
	"procurement-backend/models"
	"procurement-backend/utils"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type PurchaseItemRequest struct {
	ItemID uint `json:"item_id"`
	Qty    int  `json:"qty"`
}

type PurchaseRequest struct {
	SupplierID uint                  `json:"supplier_id"`
	Items      []PurchaseItemRequest `json:"items"`
}

func GetPurchases(c *fiber.Ctx) error {
	var purchases []models.Purchasing

	err := database.DB.
		Preload("Supplier").
		Preload("User").
		Preload("Details.Item").
		Order("date desc").
		Find(&purchases).Error

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch purchases",
		})
	}

	return c.JSON(purchases)
}

func CreatePurchase(c *fiber.Ctx) error {
	var req PurchaseRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid Request"})
	}

	if req.SupplierID == 0 || len(req.Items) == 0 {
		return c.Status(400).JSON(fiber.Map{"error": "Supplier and items are required"})
	}

	for _, itemReq := range req.Items {
		if itemReq.Qty <= 0 {
			return c.Status(400).JSON(fiber.Map{"error": "Item quantity must be greater than 0"})
		}
	}

	token := c.Locals("user").(*jwt.Token)
	claims := token.Claims.(jwt.MapClaims)
	userID := uint(claims["user_id"].(float64))

	trx := database.DB.Begin()
	if trx.Error != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to start transaction"})
	}

	defer func() {
		if err := recover(); err != nil {
			trx.Rollback()
		}
	}()

	var supplier models.Supplier
	if err := trx.First(&supplier, req.SupplierID).Error; err != nil {
		trx.Rollback()
		return c.Status(404).JSON(fiber.Map{
			"error": "Supplier not found",
		})
	}

	purchase := models.Purchasing{
		Date:       time.Now(),
		SupplierID: req.SupplierID,
		UserID:     userID,
		GrandTotal: 0,
	}

	if err := trx.Create(&purchase).Error; err != nil {
		trx.Rollback()
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to create purchase",
		})
	}

	var grandTotal float64
	var details []models.PurchasingDetail

	for _, itemRequest := range req.Items {
		item := models.Item{}
		if err := trx.First(&item, itemRequest.ItemID).Error; err != nil {
			trx.Rollback()
			return c.Status(404).JSON(fiber.Map{
				"error": fmt.Sprintf("Item with ID %d not found", itemRequest.ItemID),
			})
		}

		subTotal := float64(itemRequest.Qty) * item.Price
		grandTotal += subTotal

		detail := models.PurchasingDetail{
			PurchasingID: purchase.ID,
			ItemID:       itemRequest.ItemID,
			Qty:          itemRequest.Qty,
			SubTotal:     subTotal,
		}

		if err := trx.Create(&detail).Error; err != nil {
			trx.Rollback()
			return c.Status(500).JSON(fiber.Map{
				"error": "Failed to create purchase detail",
			})
		}

		details = append(details, detail)

		item.Stock += itemRequest.Qty
		if err := trx.Save(&item).Error; err != nil {
			trx.Rollback()
			return c.Status(500).JSON(fiber.Map{
				"error": "Failed to update item stock",
			})
		}
	}

	purchase.GrandTotal = grandTotal
	if err := trx.Save(&purchase).Error; err != nil {
		trx.Rollback()
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to update purchase grand total",
		})
	}

	if err := trx.Commit().Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Transaction failed",
		})
	}

	conf := config.LoadConfig()
	if conf.Webhook != "" {
		webhookPayload := fiber.Map{
			"event":       "purchase_created",
			"purchase_id": purchase.ID,
			"supplier_id": purchase.SupplierID,
			"supplier":    supplier.Name,
			"user_id":     userID,
			"grand_total": grandTotal,
			"items_count": len(req.Items),
			"details":     details,
			"created_at":  purchase.CreatedAt,
		}

		go func() {
			if err := utils.SendWebhook(conf.Webhook, webhookPayload); err != nil {
				log.Printf("Failed to send webhook: %v", err)
			} else {
				log.Printf("Webhook sent successfully for purchase ID: %d", purchase.ID)
			}
		}()
	}

	return c.Status(201).JSON(fiber.Map{
		"message":     "Purchase created successfully",
		"purchase_id": purchase.ID,
		"grand_total": grandTotal,
	})
}
