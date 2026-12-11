package com.example.rental_platform.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.rental_platform.model.ChatMessage;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // =========================
    // GET CHAT MESSAGES
    // BY BOOKING
    // =========================

    List<ChatMessage> findByBookingIdOrderBySentAtAsc(Long bookingId);

    // =========================
    // GET UNREAD MESSAGES
    // EXCLUDING CURRENT USER
    // =========================

    List<ChatMessage> findByBookingIdAndSenderIdNotAndIsReadFalse(Long bookingId, Long senderId);

    // =========================
    // COUNT UNREAD MESSAGES
    // EXCLUDING CURRENT USER
    // =========================

    long countByBookingIdAndSenderIdNotAndIsReadFalse(Long bookingId, Long senderId);

    // =========================
    // DELETE CHAT MESSAGES BY BOOKING ID
    // =========================

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            DELETE FROM ChatMessage c
            WHERE c.booking.id = :bookingId
            """)
    int deleteByBookingId(@Param("bookingId") Long bookingId);

    // =========================
    // DELETE CHAT MESSAGES BY BOOKING ID(s)
    // =========================

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            DELETE FROM ChatMessage c
            WHERE c.booking.id IN :bookingIds
            """)
    int deleteByBookingIdIn(@Param("bookingIds") List<Long> bookingIds);
}