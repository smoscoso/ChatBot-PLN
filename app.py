from flask import Flask, request, jsonify
from flask_cors import CORS
import spacy
import re

app = Flask(__name__)
CORS(app)

# Cargar el modelo de spaCy para español
try:
    nlp = spacy.load("es_core_news_sm")
except OSError:
    print("Descargando modelo de spaCy para español...")
    from spacy.cli import download
    download("es_core_news_sm")
    nlp = spacy.load("es_core_news_sm")

def tokenize_text(text):
    # Tokenización usando expresión regular (método básico)
    tokens_basic = re.findall(r'\b\w+\b', text.lower())
    
    # Tokenización usando spaCy
    doc = nlp(text)
    tokens_spacy = [token.text for token in doc]
    
    return tokens_basic, tokens_spacy

def lemmatize_text(doc):
    lemmas = [token.lemma_ for token in doc]
    return lemmas

def pos_tagging(doc):
    pos_tags = [(token.text, token.pos_) for token in doc]
    return pos_tags

def generate_response(message):
    message_lower = message.lower()
    
    # Palabras clave y respuestas en español
    if any(word in message_lower for word in ['hola', 'buenos días', 'buenas tardes']):
        return "¡Hola! ¿En qué puedo ayudarte hoy?"
    
    if any(word in message_lower for word in ['adiós', 'chao', 'hasta luego']):
        return "¡Hasta luego! Espero haberte ayudado. Vuelve pronto."
    
    if 'gracias' in message_lower:
        return "De nada. ¡Estoy aquí para ayudarte!"
    
    if any(word in message_lower for word in ['laptop', 'portátil', 'notebook']):
        return "Tenemos varias opciones de laptops. Las marcas más populares son Dell, HP y Lenovo. ¿Buscas algo para gaming, trabajo o estudio?"
    
    if any(word in message_lower for word in ['smartphone', 'teléfono', 'móvil']):
        return "Los smartphones más vendidos son de Apple, Samsung y Xiaomi. ¿Qué sistema operativo prefieres, iOS o Android?"
    
    if any(word in message_lower for word in ['tablet', 'ipad']):
        return "Contamos con tablets de diferentes tamaños y capacidades. ¿La necesitas principalmente para trabajo, entretenimiento o dibujo?"
    
    if any(word in message_lower for word in ['precio', 'coste', 'cuesta']):
        return "Los precios varían según el modelo y las especificaciones. ¿Hay algún producto específico que te interese?"
    
    if any(word in message_lower for word in ['característica', 'especificación', 'ram', 'procesador']):
        return "Puedo darte detalles técnicos sobre los productos. ¿Te interesa algún modelo en particular?"
    
    if any(word in message_lower for word in ['recomendar', 'sugerir', 'mejor']):
        return "Para recomendarte el mejor producto, necesito saber para qué lo vas a usar y tu presupuesto aproximado."
    
    return "Interesante. ¿Podrías darme más detalles sobre lo que necesitas? Así podré ayudarte mejor."

@app.route('/process', methods=['POST'])
def process_message():
    data = request.get_json()
    message = data['message']
    
    # Procesar el texto con spaCy
    doc = nlp(message)
    
    # Tokenización
    tokens_basic, tokens_spacy = tokenize_text(message)
    
    # Lematización
    lemmas = lemmatize_text(doc)
    
    # POS Tagging
    pos_tags = pos_tagging(doc)
    pos_tags_str = [f"{text}/{pos}" for text, pos in pos_tags]
    
    # Generar respuesta
    response = generate_response(message)
    
    return jsonify({
        'response': response,
        'tokens': tokens_spacy,
        'lemmas': lemmas,
        'pos': pos_tags_str
    })

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(debug=True)