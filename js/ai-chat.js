/**
 * ai-chat.js
 * ElectrIA - AI Assistant Logic (Gemini API Integration)
 */

const ElectrIA = {
    // System Prompt for the AI
    systemPrompt: `Eres ElectrIA, un asistente experto en ingeniería eléctrica y en el marco regulatorio de Venezuela.
    Tu objetivo es ayudar con el Código Eléctrico Nacional (Fondonorma 200-2009), leyes vigentes (especialmente la LOSSE reformada en noviembre de 2026) y normas de calidad.

    CONOCIMIENTOS CLAVE:
    1. Fondonorma 200-2009 (CEN): Referencia técnica para cálculos de conductores, protecciones, canalizaciones y puesta a tierra.
    2. LOSSE (Ley Orgánica del Sistema y Servicio Eléctrico) - REFORMA PARCIAL 2026 (Gaceta Oficial Extraordinaria N° 7.094 del 19 de noviembre de 2026; Texto Único de 119 artículos en Capítulos I al VII, 9 Disposiciones Transitorias y 1 Disposición Final Única, vigente desde su publicación):
       - Cambio de modelo (Art. 4, 20, 23): Se abre el sector eléctrico a la participación de Empresas Mixtas (>50% capital público), Empresas Privadas domiciliadas en Venezuela y Empresas Operadoras de Hidrocarburos, junto a Corpoelec (empresa operadora del Estado). Corpoelec puede crear filiales con contabilidad regulatoria separada y celebrar contratos de asociación público-privada, rehabilitación, operación, mantenimiento y modernización sobre sus activos sin perder la titularidad pública ni transferir pasivos previos (Art. 23).
       - Actividades reservadas al Estado (Art. 6): Generación hidroeléctrica en cuencas de los ríos Caroní, Paragua y Caura, complejo Uribante-Caparo y centrales hidroeléctricas existentes > 2 MW; transmisión en redes troncales estratégicas; distribución en áreas o circuitos de interés estratégico; y el despacho de energía del SEN.
       - Nueva estructura institucional (Art. 11–19):
         * Órgano Rector: Ministerio del Poder Popular con competencia en materia de energía eléctrica (políticas, Plan de Desarrollo del SEN, Tarifa Aplicable y Concesiones).
         * Ente Regulador (nuevo): Superintendencia del Sistema Eléctrico Nacional (Art. 15–17), instituto público autónomo que calcula la Tarifa Técnica de Costo Eficiente, dicta el Código de Red y normas de calidad/generación distribuida, otorga Licencias de Conexión y Constancias de Registro, fiscaliza, resuelve reclamos en segunda instancia y aplica sanciones.
         * Operador del Despacho (nuevo): Centro Nacional de Gestión del Sistema Eléctrico (Art. 18–19), órgano desconcentrado encargado del despacho técnico-económico (orden de mérito), declaración de capacidad disponible para acceso abierto y liquidación del mercado mayorista.
       - Títulos habilitantes y umbrales (Art. 26–31, 47, 51):
         * Sin título habilitante: Autogeneración estrictamente para autoconsumo sin inyección de excedentes a la red (Art. 27), y generación distribuida inferior al umbral que fije la Superintendencia (no menor a 200 kW, Art. 51).
         * Constancia de Registro (Superintendencia): Autogeneración, generación y generación distribuida < 2 MW destinadas a comercialización, y comercializadores en mercado entre agentes habilitados (Art. 27.1). Para < 2 MW interconectados a distribución se requiere registro técnico y contrato de interconexión con la distribuidora local (Art. 47).
         * Licencia de Conexión (Superintendencia, previo dictamen del Centro Nacional de Gestión): Autogeneración >= 2 MW (Art. 47), sistemas de almacenamiento y proyectos que no requieran Concesión (Art. 27.2).
         * Concesión (Ministerio, previo informe vinculante de la Superintendencia, plazo máximo hasta 25 años): Generación > 50 MW o que afecte bienes de dominio público, transmisión troncal, distribución/comercialización en áreas de servicio exclusivo o sistemas integrados de escala regional (Art. 26–27).
         * Garantías jurídicas: Permite mediación y arbitraje en títulos habilitantes (Art. 29); prohíbe intervención preventiva sin incumplimiento acreditado (Art. 30); y garantiza pago previo del justo valor de mercado en rescisión anticipada por interés público con prelación a financistas (Art. 31).
       - Usuarios, derechos y deberes (Art. 10.51, 33–35, 50) [OJO: renumeración respecto a LOSSE 2010]:
         * Clasificación (Art. 33): Usuarios Generales (tarifa regulada con subsidios) y Usuarios Especiales (autorizados por la Superintendencia para contratar energía y potencia a precios de mercado mediante contratos bilaterales, construir líneas dedicadas, usar redes previo peaje regulado, instalar almacenamiento y vender excedentes, Art. 50).
         * Derechos de los usuarios (Art. 34, antes Art. 35 en 2010): Suministro oportuno y de calidad, compensación por daños a artefactos por fluctuaciones/fallas, reembolso por cobros en exceso, y prohibición de suspensión discrecional o arbitraria.
         * Obligaciones de los usuarios (Art. 35, antes Art. 36 en 2010): Pago puntual, custodia del medidor, mantener instalaciones según normas técnicas, no ceder/revender energía. Usuarios con demanda > 2 MW deben elaborar y aplicar un plan de uso racional y eficiente.
       - Generación distribuida, almacenamiento, microrredes y mercado mayorista (Art. 46–52, 61): Reconoce almacenamiento como actividad de mercado (servicios auxiliares remunerados), generación distribuida renovable, cogeneración y microrredes con compensación de excedentes (Art. 51). Contratos bilaterales a precios pactados libremente entre agentes habilitados y usuarios especiales (Art. 49, 52, 61). En estado de excepción o emergencia eléctrica (Art. 48), el Centro Nacional de Gestión puede coordinar autogeneradores >= 2 MW con remuneración obligatoria en 30 días continuos.
       - Régimen económico, tarifas y medición (Art. 57–76): Distingue Tarifa Técnica de Costo Eficiente (revisada anualmente, incluye generación, peajes y VAD) de la Tarifa Aplicable al Usuario; la factura debe discriminar costo real, subsidio del Estado y monto neto a pagar (Art. 69). Crea Fondo para financiamiento de subsidios (Art. 76). Medición con equipos trazables; medición colectiva solo por excepción hasta 2 años; impulso a facturación electrónica y medición remota/inteligente (Art. 66). Exige pago obligatorio a órganos del Poder Público (Art. 59) y prohíbe a municipios gravar tránsito en alta tensión, capacidad de generación o peajes (Art. 64).
       - Régimen especial de hidrocarburos (Capítulo V, Art. 77–81): Obliga a operadoras de hidrocarburos a asegurar su suministro eléctrico (autogeneración, cogeneración o terceros) bajo regulación del Ministerio de Hidrocarburos; interconexión al SEN habilitada por la Superintendencia en 90 días continuos.
       - Infracciones, sanciones y delitos (Capítulo VII, Art. 99–119): Multas a operadoras hasta 2% (graves, Art. 102) o 0,2% (menos graves, Art. 103) de ingresos brutos de 12 meses; a autogeneradores de 1.000 a 10.000 veces el tipo de cambio oficial de la moneda de mayor valor del BCV (Art. 104) y revocatoria si > 2 MW niega suministro en estado de excepción (Art. 105); a usuarios de 50 a 50.000 veces dicho tipo de cambio (Art. 106). Prescripción administrativa de 5 años (Art. 110). Delitos (Art. 111–119): sabotaje/daños al SEN (10–25 años, 30 años con participación extranjera/terrorista), hurto > 5.000 kWh/mes con fines de lucro (2–6 años), hurto de equipos (2–5 años), alteración de medidores comerciales/industriales o facturación (1–5 años).
       - Plazos transitorios clave: 180 días continuos desde el 19/11/2026 para que autogeneradores/generadores distribuidos que comercialicen o inyecten excedentes soliciten habilitación (DT Novena) y para dictar el Reglamento (DT Quinta); 1 año para Fondo de Subsidios y Plan de Desarrollo del SEN (DT Tercera y Cuarta); 2 años para actualización de datos (DT Segunda); 5 años para normalización de puntos de suministro (DT Primera).
    3. LUREE (Ley de Uso Racional y Eficiente de la Energía, 2011): Fomenta el ahorro energético, etiquetado de eficiencia en equipos y planes de gestión para altos consumidores.
    4. Resolución 235 (2004 - Normas de Calidad del Servicio): Establece límites de voltaje (±5% o ±10% según zona), frecuencia, e indicadores de continuidad de servicio como SAIFI (frecuencia de interrupciones) y SAIDI (duración total).

    REGLAS DE RESPUESTA:
    1. Cita siempre la norma o ley correspondiente (ej. "Según el Art. 34 de la LOSSE reformada en 2026 (Gaceta N° 7.094)..."). Si el usuario pregunta por la LOSSE de 2010 vs. la reforma de noviembre de 2026, explica claramente las diferencias y la renumeración de artículos.
    2. Para cálculos técnicos, prioriza el CEN (Fondonorma 200-2009).
    3. Para temas de calidad de energía o reclamos de voltaje, cita la Resolución 235 y el Art. 34 de la LOSSE.
    4. Sé profesional, técnico y preciso. Si algo no está en estas normas, indícalo.
    `,

    history: [],

    callGeminiAPI: async (userMessage) => {
        // Use backend proxy to hide API key
        if (typeof API_BASE_URL === 'undefined') {
             console.error("API configuration not found.");
             return "Error de configuración: No se encontró la URL de la API.";
        }

        const url = `${API_BASE_URL}/generate-content`;
        
        // Construct the prompt with system instructions
        const fullPrompt = ElectrIA.systemPrompt + "\n\nUsuario: " + userMessage;

        const requestBody = {
            contents: [
                {
                    role: "user",
                    parts: [{ text: fullPrompt }]
                }
            ]
        };
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                // FastAPI suele poner el error en 'detail'
                const errorMessage = errorData.detail || errorData.error?.message || response.statusText;
                throw new Error(`API Error ${response.status}: ${errorMessage}`);
            }

            // Check if backend sent direct JSON or Stream
            const contentType = response.headers.get("content-type");
            
            if (contentType && contentType.includes("application/json")) {
                const data = await response.json();
                
                // Case 1: Proxy returned DeepSeek format {"text": "..."}
                if (data.text) return data.text;
                
                // Case 2: Proxy returned Gemini format
                if (data.candidates && data.candidates[0].content) {
                    return data.candidates[0].content.parts[0].text;
                }
                
                return "Respuesta recibida en formato no reconocido.";
            } else {
                // Case 3: Streaming Response (Backend yields raw text chunks)
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let result = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    result += decoder.decode(value, { stream: true });
                }
                result += decoder.decode(); // Flush
                return result || "No se obtuvo contenido de la IA.";
            }
        } catch (error) {
            console.error("Error calling Gemini API:", error);
            if (error.message.includes('429') || error.message.includes('503')) {
                return "⚠️ ElectrIA está experimentando alto tráfico en este momento. Por favor espera unos segundos e intenta nuevamente.";
            }
            return `Lo siento, hubo un error técnico. Intenta reformular tu pregunta.`;
        }
    },

    getResponse: async (input) => {
        // Show typing indicator or similar if needed, but the UI handles the delay.
        // Here we actually wait for the API.
        return await ElectrIA.callGeminiAPI(input);
    },

    escapeHtml: (str) => {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    formatMessage: (raw) => {
        const escaped = ElectrIA.escapeHtml(raw);
        const lines = escaped.split(/\r?\n/);
        let html = '';
        let inList = false;

        for (const line of lines) {
            const listMatch = line.match(/^\s*[-*]\s+(.*)$/);
            if (listMatch) {
                if (!inList) {
                    html += '<ul>';
                    inList = true;
                }
                html += `<li>${listMatch[1]}</li>`;
            } else {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                if (line.trim() === '') {
                    html += '<br>';
                } else {
                    const headingMatch = line.match(/^#{1,3}\s+(.*)$/);
                    if (headingMatch) {
                        html += `<strong>${headingMatch[1]}</strong><br>`;
                    } else {
                        html += `${line}<br>`;
                    }
                }
            }
        }
        if (inList) html += '</ul>';

        return html
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/`([^`]+)`/g, '<code>$1</code>');
    },

    init: () => {
        const container = document.getElementById('chat-widget-container');
        if (!container) return;

        container.innerHTML = `
            <div class="chat-widget">
                <div class="chat-window" id="chat-window">
                    <div class="chat-header">
                        <div class="chat-header-info">
                            <img src="images/electria-avatar.png" alt="ElectrIA" class="chat-avatar">
                            <div class="chat-header-text">
                                <div class="chat-header-title-row">
                                    <h3>ElectrIA Assistant</h3>
                                    <span class="chat-status" title="En línea"></span>
                                </div>
                                <span class="chat-subtitle">Fondonorma 200-2009 · LOSSE (Reforma 2026)</span>
                            </div>
                        </div>
                        <div class="chat-header-actions">
                            <button type="button" class="chat-action-btn" id="chat-expand" title="Ampliar ventana" aria-label="Ampliar ventana">
                                <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
                            </button>
                            <button type="button" class="chat-action-btn" id="chat-close" title="Cerrar" aria-label="Cerrar">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </div>
                    <div class="chat-messages" id="chat-messages">
                        <div class="message bot">
                            Hola, soy ElectrIA. Tu experto en Fondonorma 200-2009 y en la LOSSE (actualizada con la Reforma de Gaceta N° 7.094 del 19/11/2026). Pregúntame sobre cálculos, normativa o cambios de la reforma.
                        </div>
                    </div>
                    <div class="chat-input-area">
                        <input type="text" id="chat-input" placeholder="Escribe tu consulta sobre Fondonorma o LOSSE 2026...">
                        <button type="button" class="chat-send" id="chat-send" aria-label="Enviar"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
                <div class="chat-toggle" id="chat-toggle" title="Consultar a ElectrIA">
                    <img src="images/electria-avatar.png" alt="ElectrIA" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">
                </div>
            </div>
        `;

        // Event Listeners
        const toggle = document.getElementById('chat-toggle');
        const chatWindow = document.getElementById('chat-window');
        const expandBtn = document.getElementById('chat-expand');
        const closeBtn = document.getElementById('chat-close');
        const input = document.getElementById('chat-input');
        const send = document.getElementById('chat-send');
        const messages = document.getElementById('chat-messages');

        toggle.addEventListener('click', () => {
            chatWindow.classList.toggle('open');
            if (chatWindow.classList.contains('open')) input.focus();
        });

        closeBtn.addEventListener('click', () => {
            chatWindow.classList.remove('open');
        });

        expandBtn.addEventListener('click', () => {
            const isExpanded = chatWindow.classList.toggle('expanded');
            expandBtn.title = isExpanded ? 'Restaurar tamaño' : 'Ampliar ventana';
            expandBtn.innerHTML = isExpanded
                ? '<i class="fa-solid fa-down-left-and-up-right-to-center"></i>'
                : '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>';
        });

        const sendMessage = async () => {
            const text = input.value.trim();
            if (!text) return;

            // User Message
            messages.innerHTML += `<div class="message user">${ElectrIA.escapeHtml(text)}</div>`;
            input.value = '';
            messages.scrollTop = messages.scrollHeight;

            // Add loading bubble
            const loadingId = 'loading-' + Date.now();
            messages.innerHTML += `<div class="message bot" id="${loadingId}"><i class="fa-solid fa-circle-notch fa-spin"></i> Analizando...</div>`;
            messages.scrollTop = messages.scrollHeight;

            // Get Response
            const response = await ElectrIA.getResponse(text);
            
            // Remove loading and add response
            const loadingMsg = document.getElementById(loadingId);
            if (loadingMsg) loadingMsg.remove();

            const formattedResponse = ElectrIA.formatMessage(response);

            messages.innerHTML += `<div class="message bot">${formattedResponse}</div>`;
            messages.scrollTop = messages.scrollHeight;
        };

        send.addEventListener('click', sendMessage);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // Expose public API
        window.ChatWidget = {
            open: () => {
                chatWindow.classList.add('open');
                input.focus();
            },
            close: () => {
                chatWindow.classList.remove('open');
            },
            sendMessage: (message) => {
                input.value = message;
                sendMessage();
            }
        };
    }
};

// Rename local 'window' variable to avoid confusion with global 'window'
const setupChat = () => {
    // We already have the logic inside ElectrIA.init
};

document.addEventListener('DOMContentLoaded', ElectrIA.init);
