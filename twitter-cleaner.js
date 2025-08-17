// Guarda tu path de perfil para identificar tus tweets
const profile_path = location.pathname.match(new RegExp("/[^/]+"))[0];

// Función para procesar tweets visibles
function procesarTweets() {
    const tweets = document.querySelectorAll('article[data-testid="tweet"]:not([data-processed])');
    
    tweets.forEach(tweet => {
        tweet.dataset.processed = "true"; // Marcar como procesado

        // Es tu tweet
        if (tweet.querySelector(`[data-testid="User-Name"] a[href="${profile_path}"]`)) {
            console.debug("🗑 Borrando tweet propio...");
            const dropdown = tweet.querySelector('button[data-testid="caret"]');
            if (dropdown) {
                dropdown.click();
                esperarYClick('[data-testid="Dropdown"] [role="menuitem"]:first-child', () => {
                    esperarYClick('[data-testid="confirmationSheetConfirm"]');
                });
            }
            return;
        }

        // Tweet ajeno
        const unlike = tweet.querySelector('button[data-testid="unlike"]');
        if (unlike) {
            console.debug("💔 Quitando like...");
            unlike.click();
        }

        const unretweet = tweet.querySelector('button[data-testid="unretweet"]');
        if (unretweet) {
            console.debug("🔁 Quitando retuit...");
            unretweet.click();
            esperarYClick('[data-testid="unretweetConfirm"]');
            return;
        }

        // Si no hay like ni retuit, ocultar
        console.debug("🚫 Ocultando tweet ajeno...");
        tweet.remove();
    });
}

// Función auxiliar para esperar y dar click cuando el elemento exista
function esperarYClick(selector, callback) {
    const maxWait = 3000; // 3 segundos máximo
    const start = Date.now();
    
    const timer = setInterval(() => {
        const el = document.querySelector(selector);
        if (el) {
            el.click();
            clearInterval(timer);
            if (callback) callback();
        } else if (Date.now() - start > maxWait) {
            console.error("⏳ Tiempo de espera agotado para:", selector);
            clearInterval(timer);
        }
    }, 200);
}

// Activar observador para nuevos tweets
const observer = new MutationObserver(() => {
    procesarTweets();
});

// Observar el cuerpo de la página
observer.observe(document.body, { childList: true, subtree: true });

// Procesar tweets que ya estén cargados al inicio
procesarTweets();

console.debug("✅ Script iniciado: se limpiarán tweets en cuanto aparezcan");
