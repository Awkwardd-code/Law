(() => {
    const root = document.documentElement;
    const navigationKeys = new Set([
        'Tab',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'PageUp',
        'PageDown',
        'Enter',
        ' ',
    ]);

    document.addEventListener(
        'pointerdown',
        () => root.classList.add('pointer-interaction'),
        true,
    );

    document.addEventListener(
        'keydown',
        (event) => {
            const target = event.target;
            const isTextEntry =
                target instanceof HTMLElement &&
                (target.isContentEditable ||
                    target.matches(
                        'textarea, input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])',
                    ));

            if (event.key === 'Tab' || (!isTextEntry && navigationKeys.has(event.key))) {
                root.classList.remove('pointer-interaction');
            }
        },
        true,
    );
})();
