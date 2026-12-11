// =========================================================
// GET RENTAL ID FROM URL
// =========================================================

const params = new URLSearchParams(window.location.search);

const rentalId = params.get("id");


// =========================================================
// GLOBAL MAP VARIABLES
// =========================================================

let rentalMap = null;
let rentalMarker = null;
let rentalTileLayer = null;


// =========================================================
// OPENSTREETMAP CONFIGURATION
// =========================================================

const OSM_TILE_URL =
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const OSM_TILE_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';


// =========================================================
// LEAFLET MARKER ICON
// =========================================================
//
// We explicitly provide the marker URLs.
// This fixes the broken "Marker" image shown
// in your screenshot.
//

const rentalMarkerIcon = L.icon({
    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

    iconSize: [25, 41],

    iconAnchor: [12, 41],

    popupAnchor: [1, -34],

    shadowSize: [41, 41]
});


// =========================================================
// PAGE LOAD
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    if (!rentalId) {

        alert("Invalid Rental ID");

        window.location.href = "../index.html";

        return;
    }

    loadRentalDetails();

    loadRatingSummary();

    loadReviews();
});


// =========================================================
// LOAD RENTAL DETAILS
// =========================================================

async function loadRentalDetails() {

    try {

        const result = await apiGet(
            "/rental-items/" + rentalId
        );


        if (!result.success) {

            alert(
                result.message ||
                "Unable to load rental."
            );

            return;
        }


        const rental = result.data;


        // =====================================================
        // LOCATION TEXT
        // =====================================================

        const mapLocationElement =
            document.getElementById("mapLocation");


        if (mapLocationElement) {

            mapLocationElement.textContent =
                rental.location ||
                "Location not available.";
        }


        // =====================================================
        // LOAD MAP
        // =====================================================

        if (rental.location) {

            await loadRentalMap(
                rental.location
            );

        } else {

            setMapError(
                "Location not available."
            );
        }


        // =====================================================
        // RENTAL IMAGES
        // =====================================================

        const rentalImages =
            (
                rental.imageUrls &&
                Array.isArray(rental.imageUrls) &&
                rental.imageUrls.length > 0
            )
                ? rental.imageUrls.filter(Boolean)
                : [rental.imageUrl].filter(Boolean);


        const rentalImagesContainer =
            document.getElementById(
                "rentalImages"
            );


        if (rentalImagesContainer) {

            if (rentalImages.length > 0) {

                rentalImagesContainer.innerHTML =
                    rentalImages
                        .map(
                            (url, index) => `
                                <img
                                    src="${escapeHtml(url)}"
                                    alt="Rental Photo ${index + 1}"
                                    loading="lazy"
                                    onerror="this.style.display='none';"
                                >
                            `
                        )
                        .join("");

            } else {

                rentalImagesContainer.innerHTML = `
                    <img
                        src="https://via.placeholder.com/700x450"
                        alt="Rental Image"
                    >
                `;
            }
        }


        // =====================================================
        // RENTAL TITLE
        // =====================================================

        const rentalTitle =
            document.getElementById(
                "rentalTitle"
            );


        if (rentalTitle) {

            rentalTitle.textContent =
                rental.title || "";
        }


        // =====================================================
        // RENTAL CATEGORY
        // =====================================================

        const rentalCategory =
            document.getElementById(
                "rentalCategory"
            );


        if (rentalCategory) {

            rentalCategory.textContent =
                rental.category || "";
        }


        // =====================================================
        // RENTAL LOCATION
        // =====================================================

        const rentalLocation =
            document.getElementById(
                "rentalLocation"
            );


        if (rentalLocation) {

            rentalLocation.textContent =
                rental.location || "";
        }


        // =====================================================
        // OWNER
        // =====================================================

        const ownerElement =
            document.getElementById(
                "rentalOwner"
            );


        if (ownerElement) {

            ownerElement.textContent =
                rental.ownerName || "Unknown";
        }


        // =====================================================
        // OWNER PHONE
        // =====================================================

        const ownerPhoneElement =
            document.getElementById(
                "rentalOwnerPhone"
            );


        if (ownerPhoneElement) {

            ownerPhoneElement.textContent =
                rental.ownerPhone ||
                "Not available";
        }


        // =====================================================
        // PRICE
        // =====================================================

        const rentalPrice =
            document.getElementById(
                "rentalPrice"
            );


        if (rentalPrice) {

            rentalPrice.textContent =
                "₹" +
                (
                    rental.pricePerDay || 0
                ) +
                " / Day";
        }


        // =====================================================
        // DESCRIPTION
        // =====================================================

        const rentalDescription =
            document.getElementById(
                "rentalDescription"
            );


        if (rentalDescription) {

            rentalDescription.textContent =
                rental.description || "";
        }


        // =====================================================
        // AVAILABILITY
        // =====================================================

        const status =
            document.getElementById(
                "rentalAvailable"
            );


        const bookNowButton =
            document.getElementById(
                "bookNowBtn"
            );


        if (rental.available) {

            if (status) {

                status.textContent =
                    "Available";

                status.className =
                    "available";
            }


            if (bookNowButton) {

                bookNowButton.disabled =
                    false;
            }

        } else {

            if (status) {

                status.textContent =
                    "Not Available";

                status.className =
                    "not-available";
            }


            if (bookNowButton) {

                bookNowButton.disabled =
                    true;
            }
        }


    } catch (error) {

        console.error(
            "Failed to load rental details:",
            error
        );


        alert(
            "Unable to load rental details."
        );
    }
}


// =========================================================
// LOAD RATING SUMMARY
// =========================================================

async function loadRatingSummary() {

    try {

        const result =
            await apiGet(
                "/reviews/rental-item/" +
                rentalId +
                "/summary"
            );


        if (!result.success) {

            return;
        }


        const averageRating =
            document.getElementById(
                "averageRating"
            );


        const totalReviews =
            document.getElementById(
                "totalReviews"
            );


        if (averageRating) {

            averageRating.textContent =
                "⭐ " +
                (
                    result.data.averageRating ??
                    0
                );
        }


        if (totalReviews) {

            totalReviews.textContent =
                result.data.totalReviews ??
                0;
        }


    } catch (error) {

        console.error(
            "Failed to load rating summary:",
            error
        );
    }
}


// =========================================================
// LOAD REVIEWS
// =========================================================

async function loadReviews() {

    try {

        const result =
            await apiGet(
                "/reviews/rental-item/" +
                rentalId
            );


        const container =
            document.getElementById(
                "reviewContainer"
            );


        if (!container) {

            return;
        }


        container.innerHTML = "";


        if (
            !result.success ||
            !result.data ||
            result.data.length === 0
        ) {

            container.innerHTML =
                "<p>No reviews yet.</p>";

            return;
        }


        result.data.forEach(
            review => {

                const reviewCard =
                    document.createElement(
                        "div"
                    );


                reviewCard.className =
                    "review-card";


                reviewCard.innerHTML = `
                    <h4>
                        ${escapeHtml(
                    review.userName ||
                    "Anonymous"
                )}
                    </h4>

                    <p>
                        ⭐ ${escapeHtml(
                    String(
                        review.rating ?? 0
                    )
                )}/5
                    </p>

                    <p>
                        ${escapeHtml(
                    review.comment || ""
                )}
                    </p>
                `;


                container.appendChild(
                    reviewCard
                );
            }
        );


    } catch (error) {

        console.error(
            "Failed to load reviews:",
            error
        );
    }
}


// =========================================================
// BOOK BUTTON
// =========================================================

const bookNowBtn =
    document.getElementById(
        "bookNowBtn"
    );


if (bookNowBtn) {

    bookNowBtn.addEventListener(
        "click",
        () => {

            if (bookNowBtn.disabled) {

                return;
            }


            window.location.href =
                "booking.html?rentalId=" +
                encodeURIComponent(
                    rentalId
                );
        }
    );
}


// =========================================================
// WISHLIST BUTTON
// =========================================================

const wishlistBtn =
    document.getElementById(
        "wishlistBtn"
    );


if (wishlistBtn) {

    wishlistBtn.addEventListener(
        "click",
        async () => {

            try {

                const result =
                    await apiPost(
                        "/wishlist/" +
                        rentalId
                    );


                if (result.success) {

                    alert(
                        "Added to Wishlist"
                    );

                } else {

                    alert(
                        result.message ||
                        "Unable to add to Wishlist"
                    );
                }


            } catch (error) {

                console.error(
                    "Wishlist error:",
                    error
                );


                alert(
                    "Unable to add to Wishlist."
                );
            }
        }
    );
}


// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHtml(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value == null
            ? ""
            : String(value);


    return div.innerHTML;
}


// =========================================================
// GEOCODE LOCATION USING NOMINATIM
// =========================================================

async function geocodeWithNominatim(
    location
) {

    if (!location) {

        return null;
    }


    const url =
        "https://nominatim.openstreetmap.org/search?" +
        new URLSearchParams({

            q: location,

            format: "json",

            limit: "1"
        });


    const response =
        await fetch(
            url,
            {
                headers: {
                    "Accept":
                        "application/json",
                    "User-Agent":
                        "SmartRentalPlatform/1.0 (contact@smartrental.app)"
                }
            }
        );


    if (!response.ok) {

        throw new Error(
            "OpenStreetMap geocoding failed: " +
            response.status
        );
    }


    const result =
        await response.json();


    if (
        !result ||
        result.length === 0
    ) {

        return null;
    }


    const latitude =
        parseFloat(
            result[0].lat
        );


    const longitude =
        parseFloat(
            result[0].lon
        );


    if (
        Number.isNaN(latitude) ||
        Number.isNaN(longitude)
    ) {

        return null;
    }


    return {
        latitude: latitude,
        longitude: longitude
    };
}


// =========================================================
// MAP ERROR
// =========================================================

function setMapError(
    message,
    type = "error"
) {

    const errorElement =
        document.getElementById(
            "mapError"
        );


    if (!errorElement) {

        return;
    }


    errorElement.textContent =
        message || "";


    errorElement.className =
        "map-error " +
        type;


    if (!message) {

        errorElement.style.display =
            "none";

    } else {

        errorElement.style.display =
            "block";
    }
}


// =========================================================
// DESTROY EXISTING MAP
// =========================================================

function destroyRentalMap() {

    if (rentalMarker) {

        try {

            rentalMarker.remove();

        } catch (error) {

            console.warn(
                "Unable to remove marker:",
                error
            );
        }

        rentalMarker = null;
    }


    if (rentalTileLayer) {

        try {

            rentalTileLayer.remove();

        } catch (error) {

            console.warn(
                "Unable to remove tile layer:",
                error
            );
        }

        rentalTileLayer = null;
    }


    if (rentalMap) {

        try {

            rentalMap.off();

            rentalMap.remove();

        } catch (error) {

            console.warn(
                "Unable to remove old map:",
                error
            );
        }

        rentalMap = null;
    }


    const mapElement =
        document.getElementById(
            "rentalMap"
        );


    if (mapElement) {

        mapElement.innerHTML = "";
    }
}


// =========================================================
// LOAD RENTAL MAP
// =========================================================

async function loadRentalMap(
    location
) {

    setMapError("");


    // =====================================================
    // CHECK LOCATION
    // =====================================================

    if (!location) {

        setMapError(
            "Map cannot be loaded without a location."
        );

        return;
    }


    // =====================================================
    // CHECK LEAFLET
    // =====================================================

    if (
        typeof L === "undefined"
    ) {

        console.error(
            "Leaflet is not loaded."
        );


        setMapError(
            "Map library failed to load."
        );

        return;
    }


    // =====================================================
    // MAP ELEMENT
    // =====================================================

    const mapElement =
        document.getElementById(
            "rentalMap"
        );


    if (!mapElement) {

        console.error(
            "Element #rentalMap not found."
        );

        return;
    }


    // =====================================================
    // GEOCODE ADDRESS
    // =====================================================

    let coordinates = null;


    try {

        coordinates =
            await geocodeWithNominatim(
                location
            );

    } catch (error) {

        console.error(
            "Geocoding failed:",
            error
        );


        setMapError(
            "Unable to find map location."
        );

        return;
    }


    // =====================================================
    // COORDINATES NOT FOUND
    // =====================================================

    if (!coordinates) {

        console.warn(
            "Location not found:",
            location
        );


        setMapError(
            "Unable to find coordinates for this location."
        );

        return;
    }


    const latitude =
        coordinates.latitude;

    const longitude =
        coordinates.longitude;


    // =====================================================
    // DESTROY ANY PREVIOUS MAP
    // =====================================================

    destroyRentalMap();


    // =====================================================
    // CREATE ONE LEAFLET MAP
    // =====================================================

    rentalMap =
        L.map(
            mapElement,
            {
                center: [
                    latitude,
                    longitude
                ],

                zoom: 13,

                zoomControl: true,

                scrollWheelZoom: true,

                dragging: true,

                doubleClickZoom: true,

                touchZoom: true,

                keyboard: true,

                attributionControl: true
            }
        );


    // =====================================================
    // CREATE ONE TILE LAYER
    // =====================================================

    rentalTileLayer = L.tileLayer(
        OSM_TILE_URL,
        {
            maxZoom: 19,
            minZoom: 3,
            tileSize: 256,
            zoomOffset: 0,
            detectRetina: false,
            attribution: OSM_TILE_ATTRIBUTION
        }
    );

    rentalTileLayer.addTo(rentalMap);


    // =====================================================
    // CREATE ONE MARKER
    // =====================================================

    rentalMarker =
        L.marker(
            [
                latitude,
                longitude
            ],
            {
                icon: rentalMarkerIcon
            }
        );


    // =====================================================
    // ADD MARKER TO MAP
    // =====================================================

    rentalMarker.addTo(
        rentalMap
    );


    // =====================================================
    // POPUP
    // =====================================================

    rentalMarker.bindPopup(
        `
        <strong>Rental Location</strong>
        <br>
        ${escapeHtml(location)}
        `
    );


    // =====================================================
    // MAP SIZE FIX
    // =====================================================

    requestAnimationFrame(
        () => {

            if (!rentalMap) {

                return;
            }


            rentalMap.invalidateSize(
                true
            );


            rentalMap.setView(
                [
                    latitude,
                    longitude
                ],
                13,
                {
                    animate: false
                }
            );
        }
    );


    // =====================================================
    // SECOND SIZE CHECK
    // =====================================================

    setTimeout(
        () => {

            if (!rentalMap) {

                return;
            }


            rentalMap.invalidateSize(
                true
            );

        },
        500
    );

    // Third check for slow connections
    setTimeout(() => { if (rentalMap) rentalMap.invalidateSize(true); }, 1500);


    console.log(
        "Rental map loaded:",
        latitude,
        longitude
    );
}