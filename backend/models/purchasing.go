package models

import "time"

type Purchasing struct {
	ID         uint      `gorm:"primaryKey"`
	Date       time.Time `gorm:"not null"`
	SupplierID uint      `gorm:"not null"`
	UserID     uint      `gorm:"not null"`
	GrandTotal float64   `gorm:"not null"`

	Supplier Supplier           `gorm:"foreignKey:SupplierID"`
	User     User               `gorm:"foreignKey:UserID"`
	Details  []PurchasingDetail `gorm:"foreignKey:PurchasingID"`

	CreatedAt time.Time
	UpdatedAt time.Time
}
