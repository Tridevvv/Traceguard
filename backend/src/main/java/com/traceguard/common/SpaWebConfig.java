package com.traceguard.common;

import java.io.IOException;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/**
 * Serves the built React app when it is bundled into the jar (the single-container deployment).
 * Files under static/ are returned as they are. Any other path that is not an API call returns
 * index.html, so React Router can handle links such as /check/TG-123 on a page reload.
 * When no frontend is bundled (local development with Vite), nothing changes.
 */
@Configuration
public class SpaWebConfig implements WebMvcConfigurer {

    private static final Resource INDEX = new ClassPathResource("static/index.html");

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String path, Resource location) throws IOException {
                        Resource file = location.createRelative(path);
                        if (file.exists() && file.isReadable()) {
                            return file;
                        }
                        if (path.startsWith("api/") || path.startsWith("v3/") || path.startsWith("swagger-ui")
                                || !INDEX.exists()) {
                            return null;
                        }
                        return INDEX;
                    }
                });
    }
}
