package main

import (
	"context"
	"fmt"
	"sync"
)

// App struct
type App struct {
	ctx       context.Context
	mu        sync.Mutex
	boundKey  string
	port      string
	buffer    string
	isRunning bool
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{
		boundKey: "F1",
		port:     "8080",
		buffer:   "",
	}
}

// Startup is called when the app starts
func (a *App) Startup(ctx context.Context) {
	a.ctx = ctx
}

// GetInitialState returns the initial state
func (a *App) GetInitialState() map[string]interface{} {
	a.mu.Lock()
	defer a.mu.Unlock()

	return map[string]interface{}{
		"boundKey":  a.boundKey,
		"port":      a.port,
		"buffer":    a.buffer,
		"isRunning": a.isRunning,
	}
}

// BindKey sets the key binding
func (a *App) BindKey(key string) error {
	a.mu.Lock()
	defer a.mu.Unlock()

	// Validate key
	if key == "" {
		return fmt.Errorf("key cannot be empty")
	}

	a.boundKey = key
	return nil
}

// GetBoundKey returns the current bound key
func (a *App) GetBoundKey() string {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.boundKey
}

// SetPort sets the port
func (a *App) SetPort(port string) error {
	a.mu.Lock()
	defer a.mu.Unlock()

	// Basic port validation
	if port == "" {
		return fmt.Errorf("port cannot be empty")
	}

	a.port = port
	return nil
}

// GetPort returns the current port
func (a *App) GetPort() string {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.port
}

// StartServer starts the server
func (a *App) StartServer() error {
	a.mu.Lock()
	defer a.mu.Unlock()

	if a.isRunning {
		return fmt.Errorf("server is already running")
	}

	// Here you would start your actual server
	// For demonstration, we'll just simulate
	a.isRunning = true

	// In real implementation, start your HTTP server here
	// go func() {
	//     http.ListenAndServe(":"+a.port, handler)
	// }()

	return nil
}

// StopServer stops the server
func (a *App) StopServer() error {
	a.mu.Lock()
	defer a.mu.Unlock()

	if !a.isRunning {
		return fmt.Errorf("server is not running")
	}

	a.isRunning = false
	return nil
}

// GetServerStatus returns server status
func (a *App) GetServerStatus() bool {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.isRunning
}

// ExecuteBuffer executes the buffer content
func (a *App) ExecuteBuffer() (string, error) {
	a.mu.Lock()
	defer a.mu.Unlock()

	if a.buffer == "" {
		return "", fmt.Errorf("buffer is empty")
	}

	// Here you would execute the code from buffer
	// For demonstration, we'll just return the buffer content
	result := fmt.Sprintf("Executed: %s", a.buffer)

	// Clear buffer after execution? Depends on your needs
	// a.buffer = ""

	return result, nil
}

// UpdateBuffer updates the buffer content
func (a *App) UpdateBuffer(content string) error {
	a.mu.Lock()
	defer a.mu.Unlock()

	a.buffer = content
	return nil
}

// GetBuffer returns the current buffer content
func (a *App) GetBuffer() string {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.buffer
}
