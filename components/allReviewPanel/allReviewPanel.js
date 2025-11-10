var currentRequestId = '';
var currentReferenceNumber = '';
var currentRequestItemId = '';
var currentRecordObj = {};
var serviceParamList = [];
var srList = [];
var selectedRequests = [];
var layoutFields = [];
var currentContacts = [];

$('#allServiceRequestTable').empty();
var innerHtml = '';
$.each(recordList, function(i,val){
    innerHtml += '<tr>'+
    '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input class="selectRequestChkbox" type="checkbox" name="' + val.id +'"><label></label></div></td>'+
    '<td class="itemNum"><a href="javascript:void(0);" class="selectRequestBtn" id="'+ val.id +'">'+ val.referenceNumber +'</a></td>'+
    '<td>'+ val.customer.name +'</td>'+
    '<td>' + JSUTIL.getDate(val.receivedDate) +'</td>'+
    '<td>' + val.sampleType +'</td>'+
    '<td>'+
    '<span class="label label-primary" style="margin-left: 10px;">' + val.requestStatus +'</span>'+
    '</td>'+
    '</tr>';   
});
$('#allServiceRequestTable').append(innerHtml);

$(document).ready(function(){
    var url = new URL(window.location.href);
    var id = url.searchParams.get('id'); 
    if (id) {
        setTimeout(function () {
            var btn = $('#allServiceRequestTable .selectRequestBtn[id="' + id + '"]');
            if (btn.length) {
                btn.trigger('click');
            } else {
                console.warn("Button with id " + id + " not found.");
            }
        }, 300);;
    }
    JSUTIL.reinitializeDataTable(); 
    $('#allReviewPanel').show();
});

