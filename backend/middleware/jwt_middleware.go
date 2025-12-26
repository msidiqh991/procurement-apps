package middleware

import (
	"procurement-backend/config"

	"github.com/gofiber/fiber/v2"
	jwtware "github.com/gofiber/jwt/v3"
)

func Protected() fiber.Handler {
	conf := config.LoadConfig()

	return jwtware.New(jwtware.Config{
		SigningKey: []byte(conf.JWTSecret),
	})
}
