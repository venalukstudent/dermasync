package com.dermasync.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public String getAiResponse(String userPrompt) {
        RestTemplate restTemplate = new RestTemplate();

        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> contents = new HashMap<>();
        Map<String, Object> parts = new HashMap<>();
        
        parts.put("text", userPrompt);
        contents.put("parts", Collections.singletonList(parts));
        requestBody.put("contents", Collections.singletonList(contents));

        String urlWithKey = apiUrl + "?key=" + apiKey;

        try {
            Map<String, Object> response = restTemplate.postForObject(urlWithKey, requestBody, Map.class);
            
            // Pengecekan aman jika Gemini memblokir karena alasan keamanan (Safety)
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            if (candidates == null || candidates.isEmpty()) {
                System.err.println(">> GEMINI BLOCK: Response tidak memiliki candidates. " + response);
                return "Maaf, pesan Anda diblokir oleh sistem keamanan AI Google.";
            }

            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            if (content == null) {
                System.err.println(">> GEMINI SAFETY BLOCK: Content bernilai null. " + response);
                return "Maaf, sistem AI menolak menjawab karena alasan kebijakan keamanan.";
            }

            List<Map<String, Object>> resParts = (List<Map<String, Object>>) content.get("parts");
            return (String) resParts.get(0).get("text");

        } catch (HttpStatusCodeException httpError) {
            // Menangkap error dari server Google (misal: 429 Too Many Requests atau 400 Bad Request)
            System.err.println(">> GEMINI API ERROR (" + httpError.getStatusCode() + "): " + httpError.getResponseBodyAsString());
            
            if (httpError.getStatusCode().value() == 429) {
                return "Maaf, AI sedang menerima terlalu banyak permintaan. Mohon tunggu 1 menit lagi.";
            }
            return "Terjadi kesalahan pada server AI (Error " + httpError.getStatusCode().value() + ").";
            
        } catch (Exception e) {
            // Menangkap error internal Java (misal: struktur JSON berubah)
            System.err.println(">> GEMINI SYSTEM ERROR: " + e.getMessage());
            e.printStackTrace();
            return "Maaf, saya sedang mengalami gangguan koneksi internal. Coba lagi nanti ya!";
        }
    }
}