SET TIMEZONE = 'Asia/Jakarta';

-- 1. TABEL: users
CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    username       VARCHAR(255) NOT NULL,
    phone_number   VARCHAR(255) NOT NULL,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password       VARCHAR(255) NOT NULL,
    balance        NUMERIC(12, 2) DEFAULT 0 NOT NULL,
    role           VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    image          VARCHAR(255),
    domisili       TEXT,
    status_mahasiswa VARCHAR(50) CHECK (status_mahasiswa IN ('Aktif', 'Non-Aktif')),
    jenis_kelamin  VARCHAR(50) CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
    created_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL: categories
CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE CHECK (name IN (
        'makanan & minuman',
        'transportasi',
        'hiburan',
        'lainnya'
    ))
);

-- 3. TABEL: transactions
CREATE TABLE transactions (
    id               SERIAL PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name             VARCHAR(255) NOT NULL,
    type             VARCHAR(50) NOT NULL CHECK (type IN ('income', 'expense')),
    category_id      INT REFERENCES categories(id),
    amount           NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    payment_method   VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'non-cash')),
    transaction_date DATE NOT NULL,
    created_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABEL: savings_groups
CREATE TABLE savings_groups (
    id               SERIAL PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    description      TEXT,
    target_amount    NUMERIC(15, 2) NOT NULL CHECK (target_amount >= 0),
    created_by       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status           VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    kategori         VARCHAR(100),
    tanggal_tercapai DATE,
    frekuensi        VARCHAR(50),
    created_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABEL: savings_members
CREATE TABLE savings_members (
    id         SERIAL PRIMARY KEY,
    group_id   INT NOT NULL REFERENCES savings_groups(id) ON DELETE CASCADE,
    user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role       VARCHAR(20) DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    status     VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    joined_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (group_id, user_id)
);

-- 6. TABEL: savings_transactions
CREATE TABLE savings_transactions (
    id               SERIAL PRIMARY KEY,
    group_id         INT NOT NULL REFERENCES savings_groups(id) ON DELETE CASCADE,
    user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type             VARCHAR(20) NOT NULL CHECK (type IN ('deposit', 'withdrawal')),
    amount           NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
    note             TEXT,
    status           VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by      INT REFERENCES users(id),
    transaction_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. FUNCTION: Hitung ulang balance user
CREATE OR REPLACE FUNCTION update_user_balance(userId INT)
RETURNS VOID AS $$
BEGIN
    UPDATE users
    SET balance = COALESCE((
        SELECT SUM(
            CASE
                WHEN type = 'income'  THEN amount
                WHEN type = 'expense' THEN -amount
            END
        )
        FROM transactions
        WHERE user_id = userId
    ), 0)
    WHERE id = userId;
END;
$$ LANGUAGE plpgsql;

-- 8. TRIGGERS
CREATE OR REPLACE FUNCTION trigger_update_user_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        PERFORM update_user_balance(NEW.user_id);
        RETURN NEW;
    END IF;
    IF (TG_OP = 'DELETE') THEN
        PERFORM update_user_balance(OLD.user_id);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_insert_transaction
AFTER INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trigger_update_user_balance();

CREATE TRIGGER trg_update_transaction
AFTER UPDATE ON transactions
FOR EACH ROW EXECUTE FUNCTION trigger_update_user_balance();

CREATE TRIGGER trg_delete_transaction
AFTER DELETE ON transactions
FOR EACH ROW EXECUTE FUNCTION trigger_update_user_balance();

-- 9. INDEX
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_savings_groups_created_by ON savings_groups(created_by);
CREATE INDEX idx_savings_groups_status ON savings_groups(status);
CREATE INDEX idx_savings_members_group_id ON savings_members(group_id);
CREATE INDEX idx_savings_members_user_id ON savings_members(user_id);
CREATE INDEX idx_savings_members_status ON savings_members(status);
CREATE INDEX idx_savings_transactions_group_id ON savings_transactions(group_id);
CREATE INDEX idx_savings_transactions_user_id ON savings_transactions(user_id);
CREATE INDEX idx_savings_transactions_status ON savings_transactions(status);
CREATE INDEX idx_savings_transactions_type ON savings_transactions(type);

-- 10. SEED DATA
INSERT INTO categories (name) VALUES
    ('makanan & minuman'),
    ('transportasi'),
    ('hiburan'),
    ('lainnya');
