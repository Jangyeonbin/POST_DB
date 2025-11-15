use post_db;

CREATE TABLE IF NOT EXISTS `post_db`.`user` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `nickname` VARCHAR(50) NOT NULL,
  `careated_at` DATETIME NOT NULL DEFAULT now(),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `username_UNIQUE` (`username` ASC) VISIBLE);
  
CREATE TABLE IF NOT EXISTS `post_db`.`post` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_table_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `count` INT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT now(),
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `fk_post_user_idx` (`user_table_id` ASC) VISIBLE,
  CONSTRAINT `fk_post_user`
    FOREIGN KEY (`user_table_id`)
    REFERENCES `post_db`.`user` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION);

CREATE TABLE IF NOT EXISTS `post_db`.`comments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `post_id` INT NOT NULL,
  `nickname` VARCHAR(50) NOT NULL,
  `comment` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT now(),
  PRIMARY KEY (`id`),
  INDEX `fk_comments_user1_idx` (`user_id` ASC) VISIBLE,
  INDEX `fk_comments_post1_idx` (`post_id` ASC) VISIBLE,
  CONSTRAINT `fk_comments_user1`
    FOREIGN KEY (`user_id`)
    REFERENCES `post_db`.`user` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_comments_post1`
    FOREIGN KEY (`post_id`)
    REFERENCES `post_db`.`post` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION);

ALTER TABLE post MODIFY COLUMN content VARCHAR(255) NULL;
ALTER TABLE post MODIFY COLUMN content VARCHAR(255) NOT NULL DEFAULT '';
ALTER TABLE post MODIFY COLUMN count INT NOT NULL DEFAULT 0;
ALTER TABLE post ADD COLUMN is_completed BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE comments
DROP FOREIGN KEY fk_comments_post1;


ALTER TABLE comments
ADD CONSTRAINT fk_comments_post1 FOREIGN KEY (post_id) REFERENCES post (id) ON DELETE CASCADE;

INSERT INTO user (username, password, nickname) VALUES ('MasterUser', 'masteruser1234', 'Master');