package com.vernora.api.phrases.infrastructure;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

public interface SavedPhraseRepository extends JpaRepository<SavedPhraseEntity, Long> {

    /** Covers both "same request retried" and "same Korean re-saved". */
    boolean existsByUserIdAndPhraseId(UUID userId, UUID phraseId);

    boolean existsByUserIdAndKorean(UUID userId, String korean);

    List<SavedPhraseEntity> findByUserIdOrderByCreatedAtDesc(UUID userId);

    /**
     * Returns the number of rows deleted: 1 if the phrase was yours, 0 if it
     * never existed or belongs to someone else. The caller cannot tell those
     * two apart — deliberately, so the API does not leak which UUIDs exist.
     */
    @Modifying
    @Transactional
    long deleteByUserIdAndPhraseId(UUID userId, UUID phraseId);
}