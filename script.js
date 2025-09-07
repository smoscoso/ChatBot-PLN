class ChatbotApp {
  constructor() {
    // DOM Elements
    this.elements = {
      chatbox: document.getElementById("chatbox"),
      userInput: document.getElementById("user-input"),
      sendBtn: document.getElementById("send-btn"),
      messageForm: document.getElementById("message-form"),
      typingIndicator: document.getElementById("typing-indicator"),
      tokensElement: document.getElementById("tokens"),
      lemmasElement: document.getElementById("lemmas"),
      posElement: document.getElementById("pos"),
      errorContainer: document.getElementById("error-container"),
      errorMessage: document.getElementById("error-message"),
      errorClose: document.getElementById("error-close"),
      loadingOverlay: document.getElementById("loading-overlay"),
    }

    // Configuration
    this.config = {
      apiUrl: "http://localhost:5000/process",
      maxMessageLength: 500,
      typingDelay: 300,
      scrollDelay: 100,
      retryAttempts: 3,
      retryDelay: 1000,
    }

    // State
    this.state = {
      isProcessing: false,
      messageCount: 0,
      retryCount: 0,
    }

    // Initialize the application
    this.init()
  }

  /**
   * Initialize the chatbot application
   */
  init() {
    this.bindEvents()
    this.setupAccessibility()
    this.focusInput()
    this.validateElements()
    // Add initial UI state setup
    this.setupInitialState()

    console.log("[Chatbot] Application initialized successfully")
  }

  /**
   * Setup accessibility features
   */
  setupAccessibility() {
    // Set initial ARIA attributes
    if (this.elements.chatbox) {
      this.elements.chatbox.setAttribute("aria-label", "Historial de conversación")
    }

    // Announce when typing indicator appears/disappears
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.target === this.elements.typingIndicator && mutation.attributeName === "style") {
          const isVisible = this.elements.typingIndicator.style.display !== "none"
          this.announceToScreenReader(isVisible ? "El asistente está escribiendo" : "El asistente terminó de escribir")
        }
      })
    })

    if (this.elements.typingIndicator) {
      observer.observe(this.elements.typingIndicator, {
        attributes: true,
        attributeFilter: ["style"],
      })
    }
  }

  /**
   * Setup initial UI state
   */
  setupInitialState() {
    // Ensure proper initial visibility
    if (this.elements.typingIndicator) {
      this.elements.typingIndicator.style.display = "none"
    }

    if (this.elements.errorContainer) {
      this.elements.errorContainer.hidden = true
    }

    if (this.elements.loadingOverlay) {
      this.elements.loadingOverlay.hidden = true
    }

    // Initial scroll to bottom
    setTimeout(() => {
      this.scrollToBottom()
    }, 100)
  }

  /**
   * Validate that all required DOM elements exist
   */
  validateElements() {
    const missingElements = Object.entries(this.elements)
      .filter(([key, element]) => !element)
      .map(([key]) => key)

    if (missingElements.length > 0) {
      console.error("[Chatbot] Missing DOM elements:", missingElements)
      this.showError("Error de inicialización: Elementos DOM faltantes")
    }
  }

  /**
   * Bind all event listeners
   */
  bindEvents() {
    // Form submission
    this.elements.messageForm?.addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleSendMessage()
    })

    // Send button click
    this.elements.sendBtn?.addEventListener("click", (e) => {
      e.preventDefault()
      this.handleSendMessage()
    })

    // Input events
    this.elements.userInput?.addEventListener("input", this.handleInputChange.bind(this))
    this.elements.userInput?.addEventListener("keypress", this.handleKeyPress.bind(this))
    this.elements.userInput?.addEventListener("focus", this.handleInputFocus.bind(this))
    this.elements.userInput?.addEventListener("blur", this.handleInputBlur.bind(this))

    // Error handling
    this.elements.errorClose?.addEventListener("click", this.hideError.bind(this))

    // Global error handling
    window.addEventListener("error", this.handleGlobalError.bind(this))
    window.addEventListener("unhandledrejection", this.handleUnhandledRejection.bind(this))
  }

  /**
   * Handle input change events
   */
  handleInputChange(event) {
    const message = event.target.value.trim()
    const isValid = message.length > 0 && message.length <= this.config.maxMessageLength

    // Update send button state
    if (this.elements.sendBtn) {
      this.elements.sendBtn.disabled = !isValid || this.state.isProcessing
    }

    // Update character count (if needed)
    this.updateCharacterCount(message.length)
  }

  /**
   * Handle keypress events
   */
  handleKeyPress(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      this.handleSendMessage()
    }
  }

  /**
   * Handle input focus
   */
  handleInputFocus() {
    if (this.elements.userInput?.parentElement) {
      this.elements.userInput.parentElement.style.transform = "translateY(-1px)"
    }
  }

  /**
   * Handle input blur
   */
  handleInputBlur() {
    if (this.elements.userInput?.parentElement) {
      this.elements.userInput.parentElement.style.transform = "translateY(0)"
    }
  }

  /**
   * Update character count display
   */
  updateCharacterCount(count) {
    // This could be implemented if a character counter is added to the UI
    if (count > this.config.maxMessageLength * 0.8) {
      console.warn(`[Chatbot] Approaching character limit: ${count}/${this.config.maxMessageLength}`)
    }
  }

  /**
   * Get current formatted time
   */
  getCurrentTime() {
    const now = new Date()
    return now.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  /**
   * Create message element with new Tailwind structure
   */
  createMessageElement(text, isUser = false) {
    const messageDiv = document.createElement("div")
    messageDiv.classList.add("flex", "gap-3", "animate-in", "slide-in-from-left", "duration-300")

    if (isUser) {
      messageDiv.classList.add("flex-row-reverse", "slide-in-from-right")
    }

    // Create avatar
    const avatarDiv = document.createElement("div")
    avatarDiv.classList.add("w-8", "h-8", "rounded-lg", "flex", "items-center", "justify-center", "flex-shrink-0")

    if (isUser) {
      avatarDiv.classList.add("bg-primary")
      avatarDiv.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary-foreground">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      `
    } else {
      avatarDiv.classList.add("bg-primary")
      avatarDiv.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary-foreground">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
        </svg>
      `
    }

    // Create content
    const contentDiv = document.createElement("div")
    contentDiv.classList.add("flex-1", "max-w-md")

    if (isUser) {
      contentDiv.classList.add("flex", "flex-col", "items-end")
    }

    const textDiv = document.createElement("div")
    textDiv.classList.add("border", "border-border", "rounded-2xl", "p-4", "shadow-sm")

    if (isUser) {
      textDiv.classList.add("bg-primary", "text-primary-foreground", "rounded-tr-md")
    } else {
      textDiv.classList.add("bg-card", "text-card-foreground", "rounded-tl-md")
    }

    textDiv.textContent = text

    const timeElement = document.createElement("time")
    timeElement.classList.add("text-xs", "text-muted-foreground", "mt-1", "block")
    timeElement.textContent = this.getCurrentTime()
    timeElement.setAttribute("datetime", new Date().toISOString())

    if (isUser) {
      timeElement.classList.add("mr-4", "text-right")
    } else {
      timeElement.classList.add("ml-4")
    }

    contentDiv.appendChild(textDiv)
    contentDiv.appendChild(timeElement)

    messageDiv.appendChild(avatarDiv)
    messageDiv.appendChild(contentDiv)

    return messageDiv
  }

  /**
   * Get user icon SVG
   */
  getUserIcon() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    `
  }

  /**
   * Get bot icon SVG
   */
  getBotIcon() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="10" rx="2" ry="2"/>
        <circle cx="12" cy="5" r="2"/>
        <path d="m12 7-2 4h4l-2-4z"/>
      </svg>
    `
  }

  /**
   * Add message to chat
   */
  addMessage(text, isUser = false) {
    if (!this.elements.chatbox || !this.elements.typingIndicator) {
      console.error("[Chatbot] Cannot add message: Missing DOM elements")
      return
    }

    const messageElement = this.createMessageElement(text, isUser)

    // Insert before typing indicator
    this.elements.chatbox.insertBefore(messageElement, this.elements.typingIndicator)

    // Update message count
    this.state.messageCount++

    // Announce new message to screen readers
    this.announceToScreenReader(`${isUser ? "Tú" : "Asistente"}: ${text}`, "polite")

    // Scroll to bottom with delay for animation
    setTimeout(() => {
      this.scrollToBottom()
    }, this.config.scrollDelay)

    console.log(`[Chatbot] Message added: ${isUser ? "User" : "Bot"} - ${text.substring(0, 50)}...`)
  }

  /**
   * Scroll chat to bottom
   */
  scrollToBottom() {
    if (this.elements.chatbox) {
      // More reliable scrolling
      requestAnimationFrame(() => {
        this.elements.chatbox.scrollTo({
          top: this.elements.chatbox.scrollHeight,
          behavior: "smooth",
        })
      })
    }
  }

  /**
   * Show typing indicator with new structure
   */
  showTypingIndicator() {
    if (this.elements.typingIndicator) {
      this.elements.typingIndicator.classList.remove("hidden")
      this.elements.typingIndicator.classList.add("flex")
      setTimeout(() => this.scrollToBottom(), this.config.scrollDelay)
    }
  }

  /**
   * Hide typing indicator with new structure
   */
  hideTypingIndicator() {
    if (this.elements.typingIndicator) {
      this.elements.typingIndicator.classList.add("hidden")
      this.elements.typingIndicator.classList.remove("flex")
    }
  }

  /**
   * Set processing state
   */
  setProcessingState(isProcessing) {
    this.state.isProcessing = isProcessing

    // Update UI elements
    if (this.elements.userInput) {
      this.elements.userInput.disabled = isProcessing
    }

    if (this.elements.sendBtn) {
      this.elements.sendBtn.disabled = isProcessing
      this.elements.sendBtn.style.opacity = isProcessing ? "0.6" : "1"
    }

    // Update ARIA attributes
    if (this.elements.messageForm) {
      this.elements.messageForm.setAttribute("aria-busy", isProcessing.toString())
    }
  }

  /**
   * Send message to backend with retry logic
   */
  async sendMessageToBackend(message, attempt = 1) {
    try {
      console.log(`[Chatbot] Sending message (attempt ${attempt}): ${message}`)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

      const response = await fetch(this.config.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: message }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      // Validate response structure
      if (!data || typeof data.response !== "string") {
        throw new Error("Respuesta del servidor inválida")
      }

      console.log("[Chatbot] Message sent successfully")
      this.state.retryCount = 0 // Reset retry count on success

      return data
    } catch (error) {
      console.error(`[Chatbot] Error sending message (attempt ${attempt}):`, error)

      // Retry logic
      if (attempt < this.config.retryAttempts && !error.name === "AbortError") {
        console.log(`[Chatbot] Retrying in ${this.config.retryDelay}ms...`)
        await this.delay(this.config.retryDelay)
        return this.sendMessageToBackend(message, attempt + 1)
      }

      // Return error response
      return {
        response: this.getErrorMessage(error),
        tokens: [],
        lemmas: [],
        pos: [],
      }
    }
  }

  /**
   * Get appropriate error message
   */
  getErrorMessage(error) {
    if (error.name === "AbortError") {
      return "⏱️ La solicitud tardó demasiado tiempo. Por favor, inténtalo de nuevo."
    }

    if (error.message.includes("Failed to fetch")) {
      return "🔧 No se pudo conectar con el servidor. Verifica que esté ejecutándose en el puerto 5000 y vuelve a intentarlo."
    }

    return `❌ Error: ${error.message}. Por favor, inténtalo de nuevo.`
  }

  /**
   * Update info panel with new card structure
   */
  updateInfoPanel(tokens, lemmas, pos) {
    const elements = [
      { element: this.elements.tokensElement, data: tokens },
      { element: this.elements.lemmasElement, data: lemmas },
      { element: this.elements.posElement, data: pos },
    ]

    elements.forEach(({ element, data }, index) => {
      if (!element) return

      setTimeout(() => {
        element.style.opacity = "0.5"

        setTimeout(() => {
          const displayText = Array.isArray(data) && data.length > 0 ? data.join(", ") : "Sin datos disponibles"
          element.textContent = displayText
          element.style.opacity = "1"
        }, 150)
      }, index * 100)
    })
  }

  /**
   * Handle send message
   */
  async handleSendMessage() {
    const message = this.elements.userInput?.value.trim()

    if (!message || this.state.isProcessing) {
      return
    }

    if (message.length > this.config.maxMessageLength) {
      this.showError(`El mensaje es demasiado largo. Máximo ${this.config.maxMessageLength} caracteres.`)
      return
    }

    try {
      // Set processing state
      this.setProcessingState(true)

      // Add user message
      this.addMessage(message, true)

      // Clear input
      if (this.elements.userInput) {
        this.elements.userInput.value = ""
      }

      // Show typing indicator
      this.showTypingIndicator()

      // Send to backend
      const nlpData = await this.sendMessageToBackend(message)

      // Hide typing indicator
      this.hideTypingIndicator()

      // Update info panel
      this.updateInfoPanel(nlpData.tokens, nlpData.lemmas, nlpData.pos)

      // Show bot response with delay
      setTimeout(() => {
        this.addMessage(nlpData.response)
      }, this.config.typingDelay)
    } catch (error) {
      console.error("[Chatbot] Error in handleSendMessage:", error)
      this.hideTypingIndicator()
      this.addMessage("❌ Ocurrió un error inesperado. Por favor, inténtalo de nuevo.")
      this.showError("Error al procesar el mensaje")
    } finally {
      // Reset processing state
      this.setProcessingState(false)

      // Focus input
      this.focusInput()
    }
  }

  /**
   * Focus input element
   */
  focusInput() {
    if (this.elements.userInput && !this.elements.userInput.disabled) {
      this.elements.userInput.focus()
    }
  }

  /**
   * Show error message with new toast structure
   */
  showError(message) {
    if (!this.elements.errorContainer || !this.elements.errorMessage) {
      console.error("[Chatbot] Cannot show error: Missing error elements")
      return
    }

    this.elements.errorMessage.textContent = message
    this.elements.errorContainer.classList.remove("hidden")

    // Auto-hide after 5 seconds
    setTimeout(() => {
      this.hideError()
    }, 5000)

    console.error(`[Chatbot] Error shown: ${message}`)
  }

  /**
   * Hide error message with new structure
   */
  hideError() {
    if (this.elements.errorContainer) {
      this.elements.errorContainer.classList.add("hidden")
    }
  }

  /**
   * Show loading overlay
   */
  showLoading() {
    if (this.elements.loadingOverlay) {
      this.elements.loadingOverlay.hidden = false
    }
  }

  /**
   * Hide loading overlay
   */
  hideLoading() {
    if (this.elements.loadingOverlay) {
      this.elements.loadingOverlay.hidden = true
    }
  }

  /**
   * Announce message to screen readers
   */
  announceToScreenReader(message, priority = "assertive") {
    const announcement = document.createElement("div")
    announcement.setAttribute("aria-live", priority)
    announcement.setAttribute("aria-atomic", "true")
    announcement.className = "sr-only"
    announcement.textContent = message

    document.body.appendChild(announcement)

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }

  /**
   * Handle global errors
   */
  handleGlobalError(event) {
    console.error("[Chatbot] Global error:", event.error)
    this.showError("Error inesperado en la aplicación")
  }

  /**
   * Handle unhandled promise rejections
   */
  handleUnhandledRejection(event) {
    console.error("[Chatbot] Unhandled promise rejection:", event.reason)
    this.showError("Error de conexión no manejado")
  }

  /**
   * Utility: Delay function
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * Get application statistics
   */
  getStats() {
    return {
      messageCount: this.state.messageCount,
      isProcessing: this.state.isProcessing,
      retryCount: this.state.retryCount,
    }
  }
}

// Initialize application when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  try {
    window.chatbotApp = new ChatbotApp()
  } catch (error) {
    console.error("[Chatbot] Failed to initialize application:", error)

    // Show basic error message
    const errorDiv = document.createElement("div")
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #ef4444;
      color: white;
      padding: 16px;
      border-radius: 8px;
      z-index: 9999;
    `
    errorDiv.textContent = "Error al inicializar la aplicación del chatbot"
    document.body.appendChild(errorDiv)
  }
})

// Export for potential module usage
if (typeof module !== "undefined" && module.exports) {
  module.exports = ChatbotApp
}
