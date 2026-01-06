package com.rentmate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class RentMateApplication {

	public static void main(String[] args) {
		SpringApplication.run(RentMateApplication.class, args);      
	}

}
