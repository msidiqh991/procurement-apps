package models

import "time"

type PurchasingDetail struct {
	ID           uint    `gorm:"primaryKey"`
	PurchasingID uint    `gorm:"not null"`
	ItemID       uint    `gorm:"not null"`
	Qty          int     `gorm:"not null"`
	SubTotal     float64 `gorm:"not null"`

	Item Item `gorm:"foreignKey:ItemID"`

	CreatedAt time.Time
	UpdatedAt time.Time
}
