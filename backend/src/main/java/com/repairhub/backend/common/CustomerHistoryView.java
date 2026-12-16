package com.repairhub.backend.common;

import com.repairhub.backend.domain.Warranty;
import java.util.List;

public record CustomerHistoryView(List<TicketView> tickets, List<Warranty> warranties) {
}
