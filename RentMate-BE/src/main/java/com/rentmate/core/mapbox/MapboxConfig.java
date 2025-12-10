package com.rentmate.core.mapbox;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
@Getter
public class MapboxConfig {
    
    @Value("${mapbox.access-token:}")
    private String accessToken;
    
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}

