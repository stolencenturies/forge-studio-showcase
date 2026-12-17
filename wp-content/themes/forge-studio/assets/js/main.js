
(() => {
    "use strict";

    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".primary-navigation");
    const header = document.querySelector(".site-header");
    const progressBar = document.querySelector(".scroll-progress-bar");

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* Mobile navigation */

    if (toggle && navigation) {
        const closeMenu = () => {
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Open navigation menu");
            navigation.classList.remove("is-open");
        };

        toggle.addEventListener("click", () => {
            const isExpanded =
                toggle.getAttribute("aria-expanded") === "true";

            toggle.setAttribute("aria-expanded", String(!isExpanded));
            toggle.setAttribute(
                "aria-label",
                isExpanded ? "Open navigation menu" : "Close navigation menu"
            );

            navigation.classList.toggle("is-open", !isExpanded);
        });

        navigation.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        document.addEventListener("click", (event) => {
            if (
                navigation.classList.contains("is-open") &&
                !navigation.contains(event.target) &&
                !toggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 760) {
                closeMenu();
            }
        });
    }

    /* Scroll progress and header state */

    let scrollTicking = false;

    const updateScrollUI = () => {
        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress = scrollableHeight > 0
            ? window.scrollY / scrollableHeight
            : 0;

        if (progressBar) {
            progressBar.style.transform = `scaleX(${progress})`;
        }

        if (header) {
            header.classList.toggle("is-scrolled", window.scrollY > 20);
        }

        scrollTicking = false;
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!scrollTicking) {
                window.requestAnimationFrame(updateScrollUI);
                scrollTicking = true;
            }
        },
        { passive: true }
    );

    window.addEventListener("resize", updateScrollUI);

    updateScrollUI();

    /* Scroll reveal */

    if (!reduceMotion && "IntersectionObserver" in window) {
        const sections = document.querySelectorAll(
            "main > section, .work-card-dynamic"
        );

        if (sections.length) {
            document.documentElement.classList.add("js-motion");

            const observer = new IntersectionObserver(
                (entries, currentObserver) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            currentObserver.unobserve(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -35px 0px"
                }
            );

            sections.forEach((section) => {
                section.classList.add("forge-reveal");
                observer.observe(section);
            });
        }
    }
})();

/* =========================================
   FORGE - LIVE PROJECT SEARCH
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.querySelector("#forge-project-search");
    const clearButton = document.querySelector("#forge-search-clear");
    const searchStatus = document.querySelector("#forge-search-status");
    const searchEmpty = document.querySelector("#forge-search-empty");
    const projectGrid = document.querySelector("#forge-project-grid");
    const pagination = document.querySelector("#forge-project-pagination");

    if (!searchInput || !projectGrid) {
        return;
    }

    const projectCards = Array.from(
        projectGrid.querySelectorAll("[data-project-card]")
    );

    const normalizeText = (value) => {
        return value
            .toLocaleLowerCase()
            .trim()
            .replace(/\s+/g, " ");
    };

    function filterProjects() {
        const searchTerm = normalizeText(searchInput.value);

        let visibleCount = 0;

        projectCards.forEach((card) => {
            const searchableContent = normalizeText(
                card.dataset.search || ""
            );

            const matches = searchableContent.includes(searchTerm);

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        const hasSearch = searchTerm.length > 0;

        if (clearButton) {
            clearButton.hidden = !hasSearch;
        }

        if (searchEmpty) {
            searchEmpty.hidden = visibleCount !== 0;
        }

        if (pagination) {
            pagination.hidden = hasSearch;
        }

        if (searchStatus) {
            searchStatus.textContent = hasSearch
                ? `${visibleCount} ${visibleCount === 1 ? "project" : "projects"} found`
                : "Browse the collection.";
        }
    }

    searchInput.addEventListener("input", filterProjects);

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            searchInput.value = "";
            filterProjects();
        }

        if (event.key === "Enter") {
            event.preventDefault();

            const firstVisibleCard = projectCards.find(
                (card) => !card.hidden
            );

            if (firstVisibleCard) {
                firstVisibleCard.querySelector("a")?.focus();
            }
        }
    });

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            searchInput.value = "";
            filterProjects();
            searchInput.focus();
        });
    }

    filterProjects();
});
