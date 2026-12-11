package com.example.rental_platform.service;

import java.io.IOException;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    // =========================================================
    // UPLOAD IMAGE
    // =========================================================

    public String uploadImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Image file cannot be empty");
        }

        try {

            Map<?, ?> uploadResult = cloudinary
                    .uploader()
                    .upload(
                            file.getBytes(),
                            Map.of());

            Object secureUrl = uploadResult.get("secure_url");

            if (secureUrl == null) {

                throw new RuntimeException(
                        "Cloudinary did not return an image URL");
            }

            return secureUrl.toString();

        } catch (IOException e) {

            throw new RuntimeException(
                    "Image upload failed",
                    e);
        }
    }

    // =========================================================
    // DELETE IMAGE
    // =========================================================

    public void deleteImage(String imageUrl) {

        if (imageUrl == null ||
                imageUrl.isBlank()) {

            return;
        }

        try {

            String publicId = extractPublicId(imageUrl);

            if (publicId == null ||
                    publicId.isBlank()) {

                return;
            }

            cloudinary
                    .uploader()
                    .destroy(
                            publicId,
                            Map.of(
                                    "resource_type",
                                    "image"));

        } catch (Exception e) {

            throw new RuntimeException(
                    "Image deletion failed",
                    e);
        }
    }

    // =========================================================
    // EXTRACT CLOUDINARY PUBLIC ID
    // =========================================================

    private String extractPublicId(
            String imageUrl) {

        if (imageUrl == null ||
                imageUrl.isBlank()) {

            return null;
        }

        try {

            /*
             * Example Cloudinary URL:
             *
             * https://res.cloudinary.com/demo/image/upload/v1234567890/folder/image.jpg
             *
             * We need:
             *
             * folder/image
             */

            String uploadMarker = "/upload/";

            int uploadIndex = imageUrl.indexOf(
                    uploadMarker);

            if (uploadIndex == -1) {

                return extractSimplePublicId(
                        imageUrl);
            }

            String publicIdWithVersion = imageUrl.substring(
                    uploadIndex +
                            uploadMarker.length());

            /*
             * Remove Cloudinary transformation/
             * version information when present.
             */

            String[] parts = publicIdWithVersion.split("/");

            int startIndex = 0;

            /*
             * If the first part starts with
             * "v" followed by digits, it is
             * the Cloudinary version.
             */
            if (parts.length > 0 &&
                    parts[0].matches(
                            "v\\d+")) {

                startIndex = 1;
            }

            StringBuilder publicId = new StringBuilder();

            for (int i = startIndex; i < parts.length; i++) {

                if (publicId.length() > 0) {
                    publicId.append("/");
                }

                publicId.append(parts[i]);
            }

            String result = publicId.toString();

            /*
             * Remove file extension.
             *
             * image.jpg
             * becomes
             * image
             */
            int extensionIndex = result.lastIndexOf(".");

            if (extensionIndex > -1) {

                result = result.substring(
                        0,
                        extensionIndex);
            }

            return result;

        } catch (Exception e) {

            return extractSimplePublicId(
                    imageUrl);
        }
    }

    // =========================================================
    // SIMPLE PUBLIC ID FALLBACK
    // =========================================================

    private String extractSimplePublicId(
            String imageUrl) {

        String[] parts = imageUrl.split("/");

        if (parts.length == 0) {
            return null;
        }

        String fileName = parts[parts.length - 1];

        int extensionIndex = fileName.lastIndexOf(".");

        if (extensionIndex > -1) {

            fileName = fileName.substring(
                    0,
                    extensionIndex);
        }

        return fileName;
    }
}