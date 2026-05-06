package com.dermasync.backend.config;

import com.dermasync.backend.entity.Category;
import com.dermasync.backend.entity.Product;
import com.dermasync.backend.entity.Role;
import com.dermasync.backend.entity.SkinType;
import com.dermasync.backend.entity.User;
import com.dermasync.backend.entity.Article; // Tambahan import
import com.dermasync.backend.entity.ArticleCategory; // Tambahan import
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.repository.ArticleRepository; // Tambahan import
import com.dermasync.backend.repository.ArticleCategoryRepository; // Tambahan import
import com.dermasync.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ArticleCategoryRepository articleCategoryRepository; // Inject repository

    @Autowired
    private ArticleRepository articleRepository; // Inject repository

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        try {
            // 1. Isi Roles
            Long roleCount = (Long) entityManager.createQuery("SELECT COUNT(r) FROM Role r").getSingleResult();
            if (roleCount == 0) {
                Role adminRole = new Role();
                adminRole.setName("ADMIN");
                entityManager.persist(adminRole);

                Role userRole = new Role();
                userRole.setName("USER");
                entityManager.persist(userRole);
                System.out.println(">> Data Seeding: Roles berhasil dibuat.");
            }

            // 2. Isi Skin Types
            Long skinCount = (Long) entityManager.createQuery("SELECT COUNT(s) FROM SkinType s").getSingleResult();
            if (skinCount == 0) {
                String[] types = {"Oily", "Dry", "Combination", "Sensitive", "Normal"};
                for (String typeName : types) {
                    SkinType st = new SkinType();
                    st.setName(typeName);
                    entityManager.persist(st);
                }
                System.out.println(">> Data Seeding: Skin Types berhasil dibuat.");
            }

            // 3. Buat User Admin Pertama (Jika belum ada)
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@dermasync.com");
                
                admin.setPassword(passwordEncoder.encode("admin123")); 
                
                admin.setFullName("Administrator DermaSync");
                
                Role adminRole = (Role) entityManager.createQuery("SELECT r FROM Role r WHERE r.name = 'ADMIN'").getSingleResult();
                admin.setRole(adminRole);

                userRepository.save(admin);
                System.out.println(">> Data Seeding: User Admin dengan password terenkripsi berhasil dibuat.");
            }

            // ==========================================
            // BAGIAN PRODUK SKINCARE
            // ==========================================

            // 4. Isi Categories
            Long categoryCount = (Long) entityManager.createQuery("SELECT COUNT(c) FROM Category c").getSingleResult();
            if (categoryCount == 0) {
                String[] categories = {"Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen"};
                for (String catName : categories) {
                    Category cat = new Category();
                    cat.setName(catName);
                    entityManager.persist(cat);
                }
                System.out.println(">> Data Seeding: Categories berhasil dibuat.");
            }

            // 5. Isi Products Skincare Awal
            Long productCount = (Long) entityManager.createQuery("SELECT COUNT(p) FROM Product p").getSingleResult();
            if (productCount == 0) {
                Category cleanserCat = (Category) entityManager.createQuery("SELECT c FROM Category c WHERE c.name = 'Cleanser'").getSingleResult();
                Category moisturizerCat = (Category) entityManager.createQuery("SELECT c FROM Category c WHERE c.name = 'Moisturizer'").getSingleResult();
                
                SkinType oilySkin = (SkinType) entityManager.createQuery("SELECT s FROM SkinType s WHERE s.name = 'Oily'").getSingleResult();
                SkinType drySkin = (SkinType) entityManager.createQuery("SELECT s FROM SkinType s WHERE s.name = 'Dry'").getSingleResult();

                Product p1 = new Product();
                p1.setName("Salicylic Acid Gentle Cleanser");
                p1.setDescription("Pembersih wajah yang efektif mengangkat sebum berlebih dan mencegah jerawat, cocok untuk kulit berminyak.");
                p1.setPrice(85000.0);
                p1.setCategory(cleanserCat);
                p1.setSkinType(oilySkin);
                entityManager.persist(p1);

                Product p2 = new Product();
                p2.setName("Hyaluronic Acid Deep Moisturizer");
                p2.setDescription("Krim pelembap intensif yang mengunci hidrasi hingga 24 jam, mengembalikan kelembapan alami kulit.");
                p2.setPrice(120000.0);
                p2.setCategory(moisturizerCat);
                p2.setSkinType(drySkin);
                entityManager.persist(p2);

                System.out.println(">> Data Seeding: Data Produk Skincare awal berhasil dibuat.");
            }

            // ==========================================
            // BAGIAN BARU: ARTIKEL EDUKASI
            // ==========================================

            // 6. Isi Kategori Artikel
            Long articleCategoryCount = (Long) entityManager.createQuery("SELECT COUNT(ac) FROM ArticleCategory ac").getSingleResult();
            if (articleCategoryCount == 0) {
                ArticleCategory eduCat = new ArticleCategory();
                eduCat.setName("Edukasi Jerawat");
                articleCategoryRepository.save(eduCat);

                ArticleCategory tipsCat = new ArticleCategory();
                tipsCat.setName("Tips Skincare");
                articleCategoryRepository.save(tipsCat);
                
                System.out.println(">> Data Seeding: Kategori Artikel berhasil dibuat.");

                // 7. Isi Artikel Awal
                Article art1 = new Article();
                art1.setTitle("Cara Menangani Jerawat Hormonal");
                art1.setContent("Jerawat hormonal biasanya muncul di area rahang dan dagu. Kuncinya adalah menjaga kebersihan kulit dengan sabun wajah berbahan lembut dan menggunakan skincare dengan kandungan Salicylic Acid.");
                art1.setCategory(eduCat);
                art1.setImageUrl("https://example.com/jerawat-hormonal.jpg");
                articleRepository.save(art1);

                Article art2 = new Article();
                art2.setTitle("Pentingnya Memilih Pelembap Sesuai Jenis Kulit");
                art2.setContent("Menggunakan pelembap yang salah dapat menyumbat pori. Jika kulit Anda kering, carilah kandungan Hyaluronic Acid. Jika berminyak, gunakan pelembap bertekstur gel yang ringan.");
                art2.setCategory(tipsCat);
                art2.setImageUrl("https://example.com/pelembap.jpg");
                articleRepository.save(art2);

                System.out.println(">> Data Seeding: Artikel edukasi awal berhasil dibuat.");
            }

        } catch (Exception e) {
            System.err.println(">> Data Seeding Gagal: " + e.getMessage());
        }
    }
}