require('./styles.scss');

var Flickity = require('flickity');
require('flickity-imagesloaded');

var $carousels = new Array();

function isDebugEnabled() {
    try {
        return localStorage.getItem('debug') === '1';
    } catch (error) {
        return false;
    }
}

function auditLog(eventName, payload) {
    if (!isDebugEnabled()) {
        return;
    }

    var timestamp = new Date().toISOString();
    if (typeof payload === 'undefined') {
        console.info('[portfolio][' + timestamp + '] ' + eventName);
        return;
    }

    console.info('[portfolio][' + timestamp + '] ' + eventName, payload);
}

window.addEventListener('error', function (event) {
    auditLog('runtime:error', {
        message: event.message,
        file: event.filename,
        line: event.lineno,
        column: event.colno
    });
});

window.addEventListener('unhandledrejection', function (event) {
    auditLog('runtime:unhandledrejection', {
        reason: event.reason
    });
});

// Modals

var rootEl = document.documentElement;
var $modals = getAll('.modal');
var $modalTriggers = getAll('.modal-trigger');
var $modalCloses = getAll('.modal-card-head .delete, .modal-card-foot .button');

var lastTrigger = null;

$modalTriggers.forEach(function ($el) {
    // Make every image trigger reachable and operable from the keyboard
    $el.setAttribute('role', 'button');
    $el.setAttribute('tabindex', '0');
    $el.setAttribute('aria-haspopup', 'dialog');

    $el.addEventListener('click', function () {
        lastTrigger = $el;
        openModal($el.dataset.target);
    });
    $el.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            $el.click();
        }
    });
});

$modals.forEach(function ($el) {
    var $title = $el.querySelector('.modal-card-title');
    $el.setAttribute('role', 'dialog');
    $el.setAttribute('aria-modal', 'true');
    if ($title) {
        $title.id = $title.id || $el.id + '-title';
        $el.setAttribute('aria-labelledby', $title.id);
    }
    var $background = $el.querySelector('.modal-background');
    if ($background) {
        $background.addEventListener('click', closeModals);
    }
});

$modalCloses.forEach(function ($el) {
    $el.addEventListener('click', function () {
        closeModals();
    });
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeModals();
    }
});

function openModal(target) {
    var $target = document.getElementById(target);
    if (!$target) {
        auditLog('modal:missing-target', { target: target });
        return;
    }

    rootEl.classList.add('is-clipped');
    $target.classList.add('is-active');
    var $close = $target.querySelector('.modal-card-head .delete');
    if ($close) {
        $close.focus();
    }
    auditLog('modal:open', { target: target });
    var carouselId = target + '-carousel';

    if (document.querySelector('#' + carouselId)) {
        // Initialize each carousel one time only
        if ($carousels.length === 0) {
            $carousels.push(initCarousel(carouselId));
        }
        else {
            var index = $carousels.findIndex(c => c.element.id == carouselId);
            if (index === -1) {
                $carousels.push(initCarousel(carouselId));
            }
        }
    }
}

function closeModals() {
    var wasOpen = $modals.some(function ($el) {
        return $el.classList.contains('is-active');
    });
    rootEl.classList.remove('is-clipped');
    $modals.forEach(function ($el) {
        $el.classList.remove('is-active');
    });
    if (wasOpen && lastTrigger) {
        lastTrigger.focus();
    }
    auditLog('modal:close-all');
}

// Functions

function initCarousel(id) {
    return new Flickity('#' + id, {
        imagesLoaded: true,
        adaptiveHeight: true // https://github.com/metafizzy/flickity/issues/11
    });
}

function getAll(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector), 0);
}