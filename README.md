# Chatbot con Procesamiento de Lenguaje Natural

Este proyecto implementa un chatbot que utiliza técnicas básicas de Procesamiento de Lenguaje Natural (PLN) como tokenización, lematización y etiquetado morfosintáctico (POS Tagging).

## Características

- Frontend desarrollado con HTML, CSS y JavaScript
- Backend en Python usando Flask
- Procesamiento de lenguaje natural con NLTK
- Interfaz de usuario moderna y responsive

## Requisitos

- Python 3.7+
- NLTK
- Flask
- Flask-CORS

## Instalación

1. Clona o descarga este proyecto
2. Instala las dependencias de Python:
   - pip install flask flask-cors nltk
3. Ejecuta el backend:
   - python app.py
4. Abre el archivo `index.html` en tu navegador

## Uso

1. Escribe un mensaje en el campo de texto
2. Presiona Enter o haz clic en el botón de enviar
3. El chatbot procesará tu mensaje y generará una respuesta
4. El panel inferior mostrará información sobre el procesamiento de lenguaje natural

## Estructura del Proyecto

- `index.html` - Interfaz principal del chatbot
- `style.css` - Estilos para la interfaz
- `script.js` - Lógica del frontend y comunicación con el backend
- `app.py` - Servidor Flask con el procesamiento de lenguaje natural

## Funcionalidades de PLN implementadas

1. **Tokenización**: División del texto en tokens (palabras)
2. **Lematización**: Reducción de palabras a su forma base (lema)
3. **POS Tagging**: Etiquetado gramatical de las palabras

## Limitaciones

- La lematización en español con NLTK tiene limitaciones ya que WordNet está optimizado para inglés
- El chatbot tiene un conjunto limitado de respuestas predefinidas
- El POS tagging puede ser menos preciso en español que en inglés

## Posibles Mejoras

- Implementar un modelo de lenguaje más avanzado
- Mejorar la lematización para español
- Añadir más funcionalidades y respuestas
- Implementar aprendizaje para mejorar con el tiempo