-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 20, 2025 at 04:17 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `appointment_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `appointment_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `staff_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL,
  `appointment_date` date NOT NULL,
  `appointment_time` time NOT NULL,
  `status` enum('scheduled','completed','canceled','rescheduled') DEFAULT 'scheduled',
  `created_at` datetime DEFAULT current_timestamp(),
  `message` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `appointments`
--

INSERT INTO `appointments` (`appointment_id`, `client_id`, `staff_id`, `service_id`, `appointment_date`, `appointment_time`, `status`, `created_at`, `message`, `location`) VALUES
(28, 5, 10, 1, '1212-12-12', '00:12:00', 'completed', '2025-09-19 22:43:59', 'asdasd', ''),
(29, 5, 11, 4, '1212-12-12', '00:12:00', 'completed', '2025-09-19 23:12:04', 'asdasdasd', ''),
(30, 6, 11, 4, '1212-12-12', '00:12:00', 'completed', '2025-09-19 23:22:26', 'cascasc', 'Talacogon Agusan Del Sur'),
(31, 6, 10, 1, '2025-09-29', '08:00:00', 'completed', '2025-09-20 08:10:05', 'we need IT support', 'Cebu City'),
(32, 6, 10, 1, '1212-12-12', '00:12:00', 'completed', '2025-09-20 08:47:31', 'asdasdasd', 'asdasdas'),
(33, 6, 11, 4, '1212-12-12', '00:12:00', 'completed', '2025-09-20 21:42:59', 'afasf', '1212131'),
(34, 7, 12, 1, '2025-09-21', '22:15:00', 'completed', '2025-09-20 22:14:17', 'hi', 'talacogon');

-- --------------------------------------------------------

--
-- Table structure for table `clients`
--

CREATE TABLE `clients` (
  `client_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `address` varchar(200) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('male','female','other') DEFAULT NULL,
  `profile_picture` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `clients`
--

INSERT INTO `clients` (`client_id`, `user_id`, `contact_number`, `address`, `date_of_birth`, `gender`, `profile_picture`) VALUES
(5, 18, '09137815139', 'Del Monte Agusan Del Sur', '2005-11-18', 'male', '1758270149915.jpg'),
(6, 26, '09137815139', 'Del Monte Agusan Del Sur', '2005-05-19', 'male', '1758295127739.webp'),
(7, 27, '09137815139', 'Del Monte Agusan Del Sur', '2025-09-24', 'female', '1758332701482.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `service_id` int(11) NOT NULL,
  `service_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `duration` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `services`
--

INSERT INTO `services` (`service_id`, `service_name`, `description`, `duration`, `price`) VALUES
(1, 'IT support', '.............................', 8, 20000.00),
(3, 'Manicure', '...........................................', 4, 350.00),
(4, 'hilot', 'all parts of body', 3, 500.00),
(5, 'IT admin', '*****************************', 4, 40000.00),
(6, 'instructor', '40-60 age', 8, 1000.00);

-- --------------------------------------------------------

--
-- Table structure for table `staff`
--

CREATE TABLE `staff` (
  `staff_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `specialty` varchar(100) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `address` varchar(200) DEFAULT NULL,
  `available` tinyint(1) DEFAULT 1,
  `profile_picture` varchar(255) DEFAULT NULL,
  `description` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `staff`
--

INSERT INTO `staff` (`staff_id`, `user_id`, `specialty`, `contact_number`, `address`, `available`, `profile_picture`, `description`) VALUES
(9, 18, 'Manicure', 'asdasd', 'asdasd', 1, NULL, 'asdasd'),
(10, 24, 'Manicure', '09137815139', 'Del Monte Agusan Del Sur', 1, '1758291717845.jpg', ''),
(11, 25, 'hilot', '09137815139', 'Del Monte Agusan Del Sur', 1, '1758294470023.png', 'Hi ako si jerome vidal 21 years old usa ka mang hilotay lumolopyo sa esperanza, agusan del sur pm lang ug gusto mo pa hilot'),
(12, 31, 'IT support', '09137815139', 'Baranggay 1, San Francisco, Agusan Del Sur', 1, '1758377614038.png', 'gamay pag na sugdan');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','staff','client') NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `password`, `role`, `created_at`) VALUES
(17, 'jboy matugas', 'jboy@gmail.com', '$2b$10$8UtyiePkNn3P23zLuP.wmeniwcos9pY2GoElsunIZzxnP8wOSeKKC', 'admin', '2025-09-19 14:34:51'),
(18, 'lance hyker palomo', 'lance@gmail.com', 'lance', 'client', '2025-09-19 14:35:11'),
(24, 'carlo', 'carlo@gmail.com', '$2b$10$oCzsyXzPt7hJ7SwoPiaT4etTdLr0FgC9Ft19xzUNlxkBxHlGbYNni', 'staff', '2025-09-19 17:30:11'),
(25, 'jerome', 'jerome@gmail.com', '$2b$10$KebJqktwx1vCQMuWahqoUOwTJASQ7BhTx0OxpUtr0SRUAN53Zor/i', 'staff', '2025-09-19 23:07:00'),
(26, 'jboy', 'j@gmail.com', '$2b$10$PcYWcwYicl20YNFCa4UUQeKUE2uJK65Kiqs5TVZJVBRieMd5WgSou', 'client', '2025-09-19 23:12:29'),
(27, 'joy', 'joy@gmail.com', '$2b$10$vB7W5FiPml2avA10L4DAGe4vISGmypBc7EzoKHn8WfhMMDQe4xXlS', 'client', '2025-09-20 09:44:28'),
(28, 'madelo', 'madelo@gmail.com', '$2b$10$Ti2IkTnUgWF07XuvNtSj9O.Ma0izzzQqOS4DDOKanX9MCutxMgHqK', 'staff', '2025-09-20 09:54:38'),
(29, 'asd', 'asd@gmailcom', '$2b$10$TDdNVruvjpTO.6fYoj3b2O8Bv.26rv3g17BRcKaRCUnxrVoQDVlcy', 'staff', '2025-09-20 21:42:08'),
(31, 'c', 'c@gmail.com', '$2b$10$FtXj6/ID19oHTSIVVqeDte9BKhkS/wvmo5cvNsLJM6QZgYm4U..Da', 'staff', '2025-09-20 22:05:31');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`appointment_id`),
  ADD KEY `fk_appt_client` (`client_id`),
  ADD KEY `fk_appt_staff` (`staff_id`),
  ADD KEY `fk_appt_service` (`service_id`);

--
-- Indexes for table `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`client_id`),
  ADD KEY `fk_client_user` (`user_id`);

--
-- Indexes for table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`service_id`);

--
-- Indexes for table `staff`
--
ALTER TABLE `staff`
  ADD PRIMARY KEY (`staff_id`),
  ADD KEY `fk_staff_user` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `appointment_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `clients`
--
ALTER TABLE `clients`
  MODIFY `client_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `services`
--
ALTER TABLE `services`
  MODIFY `service_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `staff`
--
ALTER TABLE `staff`
  MODIFY `staff_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `fk_appt_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`client_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_appt_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`service_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_appt_staff` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`staff_id`) ON DELETE CASCADE;

--
-- Constraints for table `clients`
--
ALTER TABLE `clients`
  ADD CONSTRAINT `fk_client_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `staff`
--
ALTER TABLE `staff`
  ADD CONSTRAINT `fk_staff_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
