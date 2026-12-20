package com.revu.agent.tool.dto;

import com.revu.agent.dto.ProductItemDto.ShopLinkDto;
import java.util.List;

public record PriceInfo(
    Integer price,
    List<ShopLinkDto> shopLinks
) {}
