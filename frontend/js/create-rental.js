// =========================
// MULTIPLE IMAGE UPLOAD
// =========================

const MAX_IMAGE_COUNT = 5;

const imageInput =
    document.getElementById("image");

const selectedFilesText =
    document.getElementById("selectedFilesText");

const imageCountBadge =
    document.getElementById("imageCountBadge");

const imagePreviewGrid =
    document.getElementById("imagePreviewGrid");

// Keep selected files between multiple file-picker opens
let selectedImageFiles = [];


// =========================
// IMAGE INPUT
// =========================

if (imageInput) {

    imageInput.addEventListener(
        "change",
        function () {

            const newlySelectedFiles =
                Array.from(this.files || []);

            if (newlySelectedFiles.length === 0) {
                return;
            }

            // Add new files to existing files
            newlySelectedFiles.forEach(file => {

                // Prevent duplicate file selection
                const alreadyExists =
                    selectedImageFiles.some(
                        existingFile =>
                            existingFile.name === file.name &&
                            existingFile.size === file.size &&
                            existingFile.lastModified === file.lastModified
                    );

                if (!alreadyExists) {
                    selectedImageFiles.push(file);
                }
            });


            // =========================
            // MAXIMUM 5 IMAGES
            // =========================

            if (
                selectedImageFiles.length >
                MAX_IMAGE_COUNT
            ) {

                alert(
                    "You can select a maximum of 5 images."
                );

                selectedImageFiles =
                    selectedImageFiles.slice(
                        0,
                        MAX_IMAGE_COUNT
                    );
            }


            // =========================
            // UPDATE INPUT
            // =========================

            const dataTransfer =
                new DataTransfer();

            selectedImageFiles.forEach(
                file => {
                    dataTransfer.items.add(file);
                }
            );

            imageInput.files =
                dataTransfer.files;


            // =========================
            // UPDATE UI
            // =========================

            updateImageCounter(
                selectedImageFiles
            );

            renderImagePreviews(
                selectedImageFiles
            );
        }
    );
}


// =========================
// IMAGE COUNTER
// =========================

function updateImageCounter(files) {

    const count =
        files.length;

    const remaining =
        Math.max(
            0,
            MAX_IMAGE_COUNT - count
        );


    if (selectedFilesText) {

        if (count === 0) {

            selectedFilesText.textContent =
                "You may choose up to 5 photos for the rental listing.";

        } else {

            selectedFilesText.textContent =
                `Selected ${count} file${count > 1 ? "s" : ""} for upload.`;
        }
    }


    if (imageCountBadge) {

        imageCountBadge.textContent =
            `${remaining} remaining`;

        imageCountBadge.classList.toggle(
            "warning-badge",
            remaining === 0
        );
    }
}


// =========================
// IMAGE PREVIEWS
// =========================

function renderImagePreviews(files) {

    if (!imagePreviewGrid) {
        return;
    }

    imagePreviewGrid.innerHTML = "";


    files.forEach(
        (file, index) => {

            const reader =
                new FileReader();

            reader.onload =
                function (event) {

                    const wrapper =
                        document.createElement(
                            "div"
                        );

                    wrapper.className =
                        "image-preview-item";


                    const img =
                        document.createElement(
                            "img"
                        );

                    img.src =
                        event.target.result;

                    img.alt =
                        file.name;


                    // Remove button
                    const removeButton =
                        document.createElement(
                            "button"
                        );

                    removeButton.type =
                        "button";

                    removeButton.textContent =
                        "×";

                    removeButton.className =
                        "remove-image";


                    removeButton.addEventListener(
                        "click",
                        function () {

                            selectedImageFiles =
                                selectedImageFiles.filter(
                                    (_, i) =>
                                        i !== index
                                );


                            const dataTransfer =
                                new DataTransfer();

                            selectedImageFiles.forEach(
                                file => {
                                    dataTransfer.items.add(
                                        file
                                    );
                                }
                            );

                            imageInput.files =
                                dataTransfer.files;


                            updateImageCounter(
                                selectedImageFiles
                            );

                            renderImagePreviews(
                                selectedImageFiles
                            );
                        }
                    );


                    wrapper.appendChild(img);

                    wrapper.appendChild(
                        removeButton
                    );

                    imagePreviewGrid.appendChild(
                        wrapper
                    );
                };


            reader.readAsDataURL(file);
        }
    );
}


// =========================
// LOCATION MAP
// OPENSTREETMAP ONLY
// =========================

const OSM_TILE_URL =
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

const OSM_TILE_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';


// =========================
// MAP VARIABLES
// =========================

let createRentalMap = null;

let createRentalMarker = null;

let createRentalTileLayer = null;


// =========================
// UPDATE LOCATION INPUT
// =========================

function updateLocationInput(address) {

    const locationInput =
        document.getElementById("location");

    if (locationInput) {

        locationInput.value =
            address;
    }
}


// =========================
// REVERSE GEOCODING
// OPENSTREETMAP NOMINATIM
// =========================

async function reverseGeocode(
    lat,
    lon
) {

    const response =
        await fetch(
            "https://nominatim.openstreetmap.org/reverse?" +
            new URLSearchParams({

                lat: lat,

                lon: lon,

                format: "jsonv2"
            })
        );

    if (!response.ok) {

        throw new Error(
            "OpenStreetMap reverse geocoding failed: " +
            response.status
        );
    }

    const data =
        await response.json();

    return (
        data.display_name ||
        `${lat.toFixed(5)}, ${lon.toFixed(5)}`
    );
}


// =========================
// MAP ERROR MESSAGE
// =========================

function setCreateMapError(
    message,
    type = "error"
) {

    const errorEl =
        document.getElementById(
            "createMapError"
        );

    if (!errorEl) {
        return;
    }

    if (!message) {

        errorEl.style.display =
            "none";

        errorEl.textContent =
            "";

        errorEl.classList.remove(
            "warning",
            "error"
        );

        return;
    }

    errorEl.style.display =
        "block";

    errorEl.textContent =
        message;

    errorEl.classList.toggle(
        "warning",
        type === "warning"
    );

    errorEl.classList.toggle(
        "error",
        type === "error"
    );
}


// =========================
// CREATE OPENSTREETMAP TILE LAYER
// =========================

function createOSMTileLayer(map) {

    const layer =
        L.tileLayer(
            OSM_TILE_URL,
            {
                maxZoom: 19,

                attribution:
                    OSM_TILE_ATTRIBUTION
            }
        );

    layer.addTo(map);

    return layer;
}


// =========================
// INITIALIZE CREATE RENTAL MAP
// =========================

async function initCreateRentalMap() {

    // Clear any old MapTiler warning
    setCreateMapError("");

    const mapContainer =
        document.getElementById(
            "createRentalMap"
        );

    // Check Leaflet
    if (
        !mapContainer ||
        typeof L === "undefined"
    ) {

        console.warn(
            "Create rental map cannot be initialized: missing map container or Leaflet."
        );

        return;
    }


    // =========================
    // CREATE MAP
    // =========================

    createRentalMap =
        L.map("createRentalMap");

    createRentalMap.setView(
        [
            17.3850,
            78.4867
        ],
        11
    );


    // =========================
    // OPENSTREETMAP TILES
    // =========================

    createRentalTileLayer =
        createOSMTileLayer(
            createRentalMap
        );


    // =========================
    // CREATE DEFAULT MARKER
    // =========================

    createRentalMarker =
        L.marker(
            [
                17.3850,
                78.4867
            ],
            {
                draggable: true
            }
        ).addTo(
            createRentalMap
        );


    // =========================
    // MAP SIZE FIX
    // =========================

    setTimeout(() => {

        if (createRentalMap) {

            createRentalMap.invalidateSize();
        }

    }, 200);


    // =========================
    // MARKER DRAG
    // =========================

    createRentalMarker.on(
        "dragend",
        async function () {

            const {
                lat,
                lng
            } =
                createRentalMarker.getLatLng();

            try {

                const address =
                    await reverseGeocode(
                        lat,
                        lng
                    );

                updateLocationInput(
                    address
                );

            } catch (error) {

                console.error(
                    "Reverse geocoding failed:",
                    error
                );

                updateLocationInput(
                    `${lat.toFixed(5)}, ${lng.toFixed(5)}`
                );
            }
        }
    );


    // =========================
    // MAP CLICK
    // =========================

    createRentalMap.on(
        "click",
        async function (event) {

            const {
                lat,
                lng
            } =
                event.latlng;


            // Move marker
            createRentalMarker.setLatLng(
                [
                    lat,
                    lng
                ]
            );


            try {

                const address =
                    await reverseGeocode(
                        lat,
                        lng
                    );

                updateLocationInput(
                    address
                );

            } catch (error) {

                console.error(
                    "Reverse geocoding failed:",
                    error
                );

                updateLocationInput(
                    `${lat.toFixed(5)}, ${lng.toFixed(5)}`
                );
            }
        }
    );


    // =========================
    // MAP READY
    // =========================

    console.log(
        "Create rental map loaded using OpenStreetMap."
    );
}


// =========================
// INITIALIZE MAP AFTER PAGE LOAD
// =========================

if (
    document.readyState ===
    "loading"
) {

    window.addEventListener(
        "DOMContentLoaded",
        initCreateRentalMap
    );

} else {

    initCreateRentalMap();
}


// =========================
// CREATE RENTAL FORM
// =========================

const createRentalForm =
    document.getElementById(
        "createRentalForm"
    );

if (createRentalForm) {

    createRentalForm.addEventListener(
        "submit",
        createRental
    );
}


// =========================
// CREATE RENTAL
// =========================

async function createRental(event) {

    event.preventDefault();


    // =========================
    // CHECK LOGIN
    // =========================

    const token =
        localStorage.getItem(
            "token"
        );

    if (!token) {

        alert(
            "Please login first."
        );

        return;
    }


    // =========================
    // GET FORM VALUES
    // =========================

    const title =
        document
            .getElementById("title")
            .value
            .trim();

    const description =
        document
            .getElementById("description")
            .value
            .trim();

    const category =
        document
            .getElementById("category")
            .value;

    const pricePerDay =
        document
            .getElementById("pricePerDay")
            .value;

    const location =
        document
            .getElementById("location")
            .value
            .trim();


    // =========================
    // VALIDATE LOCATION
    // =========================

    if (!location) {

        alert(
            "Please enter a location for the rental."
        );

        return;
    }


    // =========================
    // CREATE FORM DATA
    // =========================

    const formData =
        new FormData();


    formData.append(
        "title",
        title
    );

    formData.append(
        "description",
        description
    );

    formData.append(
        "category",
        category
    );

    formData.append(
        "pricePerDay",
        pricePerDay
    );

    formData.append(
        "location",
        location
    );

    // Phone (optional — from profile if not provided)
    const phoneEl = document.getElementById("phone");
    if (phoneEl && phoneEl.value.trim()) {
        formData.append("phone", phoneEl.value.trim());
    }

    // =========================
    // GET IMAGES
    // =========================

    const imageFiles =
        selectedImageFiles;


    // =========================
    // VALIDATE IMAGES
    // =========================

    if (
        imageFiles.length >
        MAX_IMAGE_COUNT
    ) {

        alert(
            "Please select up to 5 images only."
        );

        return;
    }


    // =========================
    // ADD IMAGES
    // =========================

    imageFiles.forEach(
        (file) => {

            formData.append(
                "images",
                file
            );
        }
    );


    // =========================
    // SEND REQUEST
    // =========================

    try {

        showLoading();


        const response =
            await fetch(
                API_BASE_URL +
                "/rental-items",
                {
                    method: "POST",

                    headers: {

                        Authorization:
                            "Bearer " +
                            token
                    },

                    body: formData
                }
            );


        const result =
            await response.json();


        hideLoading();


        // =========================
        // SUCCESS
        // =========================

        if (result.success) {

            alert(
                "Rental Created Successfully!"
            );

            window.location.href =
                "my-rentals.html";

            return;
        }


        // =========================
        // SERVER ERROR
        // =========================

        alert(
            result.message ||
            "Unable to create rental."
        );


    } catch (error) {

        hideLoading();


        console.error(
            "Create rental error:",
            error
        );


        alert(
            "Unable to create rental."
        );
    }
}